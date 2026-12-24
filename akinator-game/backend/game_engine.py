import json
import os
import re
import secrets
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from question_parser import parse_question


def _normalize_name(name: str) -> str:
    cleaned = name.lower().strip()
    cleaned = re.sub(r"[^\w\s]", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned


class GameEngine:
    """Manages Akinator game sessions, question evaluation, candidate filtering, and guesses."""

    MAX_GUESSES = 3
    MAX_QUESTIONS = 10

    def __init__(self, data_dir: Optional[Path] = None) -> None:
        base_dir = data_dir or Path(__file__).resolve().parent
        with open(base_dir / "dataset.json", "r", encoding="utf-8") as f:
            self.dataset: List[Dict[str, Any]] = json.load(f)

        with open(base_dir / "questions.json", "r", encoding="utf-8") as f:
            self.predefined_questions: List[Dict[str, str]] = json.load(f)

        self.by_id: Dict[str, Dict[str, Any]] = {p["id"]: p for p in self.dataset}
        self.sessions: Dict[str, Dict[str, Any]] = {}
        self._mongo_collection = self._init_mongo()

    def _init_mongo(self):
        mongo_uri = os.getenv("MONGODB_URI", "").strip()
        if not mongo_uri:
            return None
        try:
            from pymongo import MongoClient

            client = MongoClient(mongo_uri, serverSelectionTimeoutMS=2000)
            db_name = os.getenv("MONGODB_DB", "akinator_game")
            return client[db_name]["game_history"]
        except Exception:
            return None

    def _save_history(self, session: Dict[str, Any]) -> None:
        if self._mongo_collection is None:
            return
        try:
            secret = self.by_id[session["secret_id"]]
            self._mongo_collection.insert_one(
                {
                    "game_id": session["game_id"],
                    "status": session["status"],
                    "secret_name": secret["full_name"],
                    "questions_asked": len(session["history"]),
                    "guesses_attempted": session["guesses_attempted"],
                    "created_at": session["created_at"],
                    "finished_at": datetime.now(timezone.utc).isoformat(),
                }
            )
        except Exception:
            pass

    def start_game(self) -> Dict[str, Any]:
        """Create a new game session with a cryptographically random secret personality."""
        secret_person = secrets.choice(self.dataset)
        game_id = uuid.uuid4().hex

        self.sessions[game_id] = {
            "game_id": game_id,
            "secret_id": secret_person["id"],
            "candidate_ids": [p["id"] for p in self.dataset],
            "history": [],
            "guesses": [],
            "guesses_attempted": 0,
            "max_guesses": self.MAX_GUESSES,
            "max_questions": self.MAX_QUESTIONS,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        return {
            "game_id": game_id,
            "total_candidates": len(self.dataset),
            "remaining_candidates": len(self.dataset),
            "max_guesses": self.MAX_GUESSES,
            "max_questions": self.MAX_QUESTIONS,
        }

    def get_session(self, game_id: str) -> Optional[Dict[str, Any]]:
        if not game_id or not isinstance(game_id, str):
            return None
        return self.sessions.get(game_id.strip())

    def ask_question(self, game_id: str, question_text: str) -> Dict[str, Any]:
        session = self.get_session(game_id)
        if not session:
            raise KeyError("Invalid or expired game ID.")
        if session["status"] != "active":
            raise ValueError("This game has already finished. Start a new game to continue.")

        cleaned_q = (question_text or "").strip()
        if not cleaned_q:
            raise ValueError("Question cannot be empty.")

        if len(session["history"]) >= self.MAX_QUESTIONS:
            session["status"] = "revealed"
            self._save_history(session)
            secret = self.by_id[session["secret_id"]]
            return {
                "game_id": game_id,
                "question": cleaned_q,
                "answer": "REVEALED",
                "auto_revealed": True,
                "status": "revealed",
                "message": "Question count exceeded 10. Revealing the secret personality!",
                "remaining_candidates": len(session["candidate_ids"]),
                "question_count": len(session["history"]),
                "questions_asked": len(session["history"]),
                "guesses_attempted": session["guesses_attempted"],
                "history": session["history"],
                "person": self._public_profile(secret),
            }

        parsed = parse_question(cleaned_q)
        if parsed is None:
            return {
                "game_id": game_id,
                "question": cleaned_q,
                "answer": "UNKNOWN",
                "message": "Sorry, I cannot answer that question. Try asking another question.",
                "remaining_candidates": len(session["candidate_ids"]),
                "question_count": len(session["history"]),
                "history": session["history"],
            }

        predicate, _intent = parsed
        secret = self.by_id[session["secret_id"]]
        is_yes = bool(predicate(secret))
        answer_str = "YES" if is_yes else "NO"

        # Filter candidates without ever altering the originally chosen secret person
        filtered_ids = [
            pid
            for pid in session["candidate_ids"]
            if bool(predicate(self.by_id[pid])) == is_yes
        ]
        session["candidate_ids"] = filtered_ids

        entry = {
            "number": len(session["history"]) + 1,
            "question": cleaned_q,
            "answer": answer_str,
        }
        session["history"].append(entry)

        return {
            "game_id": game_id,
            "question": cleaned_q,
            "answer": answer_str,
            "message": f"Answer: {answer_str}",
            "remaining_candidates": len(session["candidate_ids"]),
            "question_count": len(session["history"]),
            "history": session["history"],
        }

    def submit_guess(self, game_id: str, guessed_name: str) -> Dict[str, Any]:
        session = self.get_session(game_id)
        if not session:
            raise KeyError("Invalid or expired game ID.")
        if session["status"] != "active":
            raise ValueError("This game has already finished. Start a new game to continue.")

        cleaned_guess = (guessed_name or "").strip()
        if not cleaned_guess:
            raise ValueError("Please enter a name to guess.")

        if session["guesses_attempted"] >= session["max_guesses"]:
            raise ValueError("Maximum number of guesses reached.")

        secret = self.by_id[session["secret_id"]]
        valid_names = [_normalize_name(secret["full_name"])] + [
            _normalize_name(alt) for alt in secret.get("alternate_names", [])
        ]
        normalized_guess = _normalize_name(cleaned_guess)

        session["guesses_attempted"] += 1
        is_correct = normalized_guess in valid_names
        session["guesses"].append({"name": cleaned_guess, "correct": is_correct})

        guesses_remaining = session["max_guesses"] - session["guesses_attempted"]

        if is_correct:
            session["status"] = "won"
            self._save_history(session)
            return {
                "game_id": game_id,
                "correct": True,
                "status": "won",
                "message": f"Correct! It was {secret['full_name']}!",
                "guesses_attempted": session["guesses_attempted"],
                "guesses_remaining": guesses_remaining,
                "questions_asked": len(session["history"]),
                "person": self._public_profile(secret),
            }

        if guesses_remaining <= 0:
            session["status"] = "lost"
            self._save_history(session)
            return {
                "game_id": game_id,
                "correct": False,
                "status": "lost",
                "out_of_guesses": True,
                "message": "Incorrect Guess! No guesses remaining.",
                "guesses_attempted": session["guesses_attempted"],
                "guesses_remaining": 0,
                "questions_asked": len(session["history"]),
                "person": self._public_profile(secret),
            }

        return {
            "game_id": game_id,
            "correct": False,
            "status": "active",
            "out_of_guesses": False,
            "message": "Incorrect Guess! Try Again.",
            "guesses_attempted": session["guesses_attempted"],
            "guesses_remaining": guesses_remaining,
            "questions_asked": len(session["history"]),
        }

    def reveal_answer(self, game_id: str) -> Dict[str, Any]:
        session = self.get_session(game_id)
        if not session:
            raise KeyError("Invalid or expired game ID.")

        if session["status"] == "active":
            session["status"] = "revealed"
            self._save_history(session)

        secret = self.by_id[session["secret_id"]]
        return {
            "game_id": game_id,
            "status": session["status"],
            "questions_asked": len(session["history"]),
            "guesses_attempted": session["guesses_attempted"],
            "person": self._public_profile(secret),
        }

    def get_public_categories(self) -> Dict[str, Any]:
        counts: Dict[str, int] = {}
        names: List[str] = []
        for person in self.dataset:
            cat = person.get("category", "Other")
            counts[cat] = counts.get(cat, 0) + 1
            names.append(person["full_name"])

        return {
            "total_personalities": len(self.dataset),
            "categories": [
                {"name": name, "count": count} for name, count in counts.items()
            ],
            "names": sorted(names),
        }

    @staticmethod
    def _public_profile(person: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": person["id"],
            "full_name": person["full_name"],
            "gender": person["gender"],
            "country": person["country"],
            "profession": person["profession"],
            "category": person["category"],
            "date_of_birth": person["date_of_birth"],
            "occupation": person["occupation"],
            "industry": person["industry"],
            "known_for": person["known_for"],
            "short_bio": person["short_bio"],
            "biography_url": person["biography_url"],
            "image_url": person["image_url"],
        }
