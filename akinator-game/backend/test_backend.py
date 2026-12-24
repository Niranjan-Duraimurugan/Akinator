import json
from pathlib import Path
import unittest

from app import app
from question_parser import parse_question


class BackendTestCase(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        data_path = Path(__file__).resolve().parent / "dataset.json"
        with open(data_path, "r", encoding="utf-8") as f:
            self.dataset = json.load(f)

    def test_dataset_requirements(self):
        self.assertGreaterEqual(len(self.dataset), 100)
        required_categories = {
            "Indian male actors",
            "Indian female actresses",
            "International male actors",
            "International female actresses",
            "Male sportspersons",
            "Female sportspersons",
            "Entrepreneurs",
            "Scientists",
            "Male politicians",
            "Female politicians",
            "Other famous public personalities",
        }
        present_categories = {p["category"] for p in self.dataset}
        self.assertEqual(required_categories, present_categories)
        for p in self.dataset:
            self.assertTrue(p["alive"])
            self.assertIn(p["gender"], ("Male", "Female"))
            self.assertTrue(p["biography_url"].startswith("https://"))
            self.assertTrue(p["image_url"].startswith("https://"))

    def test_question_parser_synonyms(self):
        virat = next(p for p in self.dataset if p["full_name"] == "Virat Kohli")
        deepika = next(p for p in self.dataset if p["full_name"] == "Deepika Padukone")

        for q in [
            "Is he a cricketer?",
            "Does this person play cricket?",
            "Is this person a cricket player?",
        ]:
            parsed = parse_question(q)
            self.assertIsNotNone(parsed, f"Failed to parse: {q}")
            pred, _ = parsed
            self.assertTrue(pred(virat))
            self.assertFalse(pred(deepika))

        self.assertTrue(parse_question("Is this person from India?")[0](virat))
        self.assertTrue(parse_question("Is this person a Bollywood actor?")[0](deepika))
        self.assertFalse(parse_question("Is this person a Bollywood actor?")[0](virat))
        self.assertIsNone(parse_question("What is their favorite pizza topping?"))

    def test_full_game_api_flow(self):
        # 1. Health & public endpoints
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(res.get_json()["total_personalities"], 100)

        res = self.client.get("/api/questions")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.get_json()["questions"]), 12)

        res = self.client.get("/api/personality/categories")
        self.assertEqual(res.status_code, 200)
        cat_data = res.get_json()
        self.assertEqual(len(cat_data["names"]), len(self.dataset))

        # 2. Start game - secret must not be exposed
        start_res = self.client.post("/api/game/start")
        self.assertEqual(start_res.status_code, 201)
        start_data = start_res.get_json()
        game_id = start_data["game_id"]
        self.assertNotIn("secret_id", start_data)
        self.assertNotIn("person", start_data)
        self.assertEqual(start_data["remaining_candidates"], len(self.dataset))

        # 3. Ask predefined & custom & unknown questions
        ask_res = self.client.post(
            "/api/game/ask",
            json={"game_id": game_id, "question": "Is the person male?"},
        )
        self.assertEqual(ask_res.status_code, 200)
        ask_data = ask_res.get_json()
        self.assertIn(ask_data["answer"], ("YES", "NO"))
        self.assertLess(ask_data["remaining_candidates"], len(self.dataset))
        self.assertEqual(ask_data["question_count"], 1)

        unknown_res = self.client.post(
            "/api/game/ask",
            json={"game_id": game_id, "question": "Does this person like ice cream?"},
        )
        self.assertEqual(unknown_res.status_code, 200)
        self.assertEqual(unknown_res.get_json()["answer"], "UNKNOWN")

        # 4. Invalid game_id check
        bad_res = self.client.post(
            "/api/game/ask",
            json={"game_id": "nonexistent", "question": "Is the person male?"},
        )
        self.assertEqual(bad_res.status_code, 404)

        # 5. Reveal answer
        rev_res = self.client.post("/api/game/reveal", json={"game_id": game_id})
        self.assertEqual(rev_res.status_code, 200)
        rev_data = rev_res.get_json()
        self.assertIn("full_name", rev_data["person"])
        self.assertEqual(rev_data["questions_asked"], 1)

        # 6. Restart & test 3-guess limit
        restart_res = self.client.post("/api/game/restart")
        self.assertEqual(restart_res.status_code, 201)
        new_game_id = restart_res.get_json()["game_id"]
        self.assertNotEqual(new_game_id, game_id)

        for i in range(3):
            g_res = self.client.post(
                "/api/game/guess",
                json={"game_id": new_game_id, "guess": "Nonexistent Person XYZ"},
            )
            self.assertEqual(g_res.status_code, 200)
            g_data = g_res.get_json()
            self.assertFalse(g_data["correct"])
            if i == 2:
                self.assertTrue(g_data["out_of_guesses"])
                self.assertIn("person", g_data)

    def test_auto_reveal_after_ten_questions(self):
        start_res = self.client.post("/api/game/start")
        self.assertEqual(start_res.status_code, 201)
        game_id = start_res.get_json()["game_id"]

        for i in range(10):
            res = self.client.post(
                "/api/game/ask",
                json={"game_id": game_id, "question": "Is the person male?"},
            )
            self.assertEqual(res.status_code, 200)
            data = res.get_json()
            self.assertIn(data["answer"], ("YES", "NO"))
            self.assertFalse(data.get("auto_revealed", False))
            self.assertNotIn("person", data)

        # 11th question (> 10) must automatically reveal the answer
        res_11 = self.client.post(
            "/api/game/ask",
            json={"game_id": game_id, "question": "Is the person Indian?"},
        )
        self.assertEqual(res_11.status_code, 200)
        data_11 = res_11.get_json()
        self.assertTrue(data_11["auto_revealed"])
        self.assertEqual(data_11["answer"], "REVEALED")
        self.assertEqual(data_11["status"], "revealed")
        self.assertIn("full_name", data_11["person"])


if __name__ == "__main__":
    unittest.main()
