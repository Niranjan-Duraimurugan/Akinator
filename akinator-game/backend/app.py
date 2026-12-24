import os
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from game_engine import GameEngine

load_dotenv()

app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret-key")

cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]
CORS(app, resources={r"/api/*": {"origins": cors_origins}})

engine = GameEngine()


@app.get("/")
def index():
    return jsonify(
        {
            "status": "ok",
            "message": "Akinator – Guess the Famous Person API is running.",
            "health": "/api/health",
        }
    ), 200


@app.get("/api/health")
def health_check():
    return jsonify({"status": "ok", "total_personalities": len(engine.dataset)}), 200


@app.get("/api/questions")
def get_questions():
    return jsonify({"questions": engine.predefined_questions}), 200


@app.get("/api/personality/categories")
def get_categories():
    return jsonify(engine.get_public_categories()), 200


@app.post("/api/game/start")
def start_game():
    result = engine.start_game()
    return jsonify(result), 201


@app.post("/api/game/restart")
def restart_game():
    result = engine.start_game()
    return jsonify(result), 201


@app.post("/api/game/ask")
def ask_question():
    payload = request.get_json(silent=True) or {}
    game_id = payload.get("game_id")
    question = payload.get("question")

    if not game_id or not isinstance(game_id, str):
        return jsonify({"error": "A valid game_id is required."}), 400
    if not question or not isinstance(question, str):
        return jsonify({"error": "A question string is required."}), 400

    try:
        result = engine.ask_question(game_id, question)
        return jsonify(result), 200
    except KeyError as exc:
        return jsonify({"error": str(exc)}), 404
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400


@app.post("/api/game/guess")
def guess_person():
    payload = request.get_json(silent=True) or {}
    game_id = payload.get("game_id")
    guess = payload.get("guess")

    if not game_id or not isinstance(game_id, str):
        return jsonify({"error": "A valid game_id is required."}), 400
    if not guess or not isinstance(guess, str):
        return jsonify({"error": "A guessed name is required."}), 400

    try:
        result = engine.submit_guess(game_id, guess)
        return jsonify(result), 200
    except KeyError as exc:
        return jsonify({"error": str(exc)}), 404
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400


@app.post("/api/game/reveal")
def reveal_person():
    payload = request.get_json(silent=True) or {}
    game_id = payload.get("game_id")

    if not game_id or not isinstance(game_id, str):
        return jsonify({"error": "A valid game_id is required."}), 400

    try:
        result = engine.reveal_answer(game_id)
        return jsonify(result), 200
    except KeyError as exc:
        return jsonify({"error": str(exc)}), 404


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    app.run(host="127.0.0.1", port=port, debug=debug)
