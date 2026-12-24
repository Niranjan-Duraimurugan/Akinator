import re
from typing import Callable, Dict, List, Optional, Tuple

Predicate = Callable[[Dict], bool]


def _normalize(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^\w\s\.\-]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text


def _has_word(text: str, words: List[str]) -> bool:
    for word in words:
        pattern = r"\b" + re.escape(word) + r"\b"
        if re.search(pattern, text):
            return True
    return False


COUNTRY_SYNONYMS: Dict[str, List[str]] = {
    "India": ["india", "indian"],
    "United States": ["united states", "america", "american", "usa", "u.s.", "u.s"],
    "United Kingdom": ["united kingdom", "uk", "u.k.", "british", "britain", "england", "english"],
    "Canada": ["canada", "canadian"],
    "Australia": ["australia", "australian", "aussie"],
    "China": ["china", "chinese", "hong kong"],
    "Ireland": ["ireland", "irish"],
    "Israel": ["israel", "israeli"],
    "Argentina": ["argentina", "argentine", "argentinian"],
    "Portugal": ["portugal", "portuguese"],
    "Serbia": ["serbia", "serbian"],
    "Jamaica": ["jamaica", "jamaican"],
    "Japan": ["japan", "japanese"],
    "Brazil": ["brazil", "brazilian"],
    "France": ["france", "french"],
    "Germany": ["germany", "german"],
    "New Zealand": ["new zealand", "kiwi"],
}

SPORT_SYNONYMS: Dict[str, List[str]] = {
    "Cricket": ["cricket", "cricketer", "cricketers", "ipl"],
    "Football": ["football", "footballer", "soccer", "fifa"],
    "Tennis": ["tennis", "grand slam"],
    "Badminton": ["badminton", "bwf"],
    "Athletics": ["athletics", "sprinter", "javelin", "track and field"],
    "Boxing": ["boxer", "boxing"],
    "Basketball": ["basketball", "nba"],
    "Formula 1": ["formula 1", "formula one", "f1", "racing driver"],
    "Gymnastics": ["gymnast", "gymnastics"],
    "Shooting": ["shooter", "sport shooter", "shooting"],
    "Wrestling": ["wrestler", "wrestling", "wwe"],
}


def parse_question(raw_question: str) -> Optional[Tuple[Predicate, str]]:
    """Parse a natural-language yes/no question into a dataset predicate.

    Returns a tuple of (predicate_fn, matched_intent) or None if the question
    cannot be mapped to supported dataset attributes.
    """
    if not raw_question or not isinstance(raw_question, str):
        return None

    text = _normalize(raw_question)
    if len(text) < 3:
        return None

    # Exact / high-confidence predefined question shortcuts
    predefined_map: Dict[str, Tuple[Predicate, str]] = {
        "is the person male": (lambda p: p.get("gender") == "Male", "gender:male"),
        "is the person female": (lambda p: p.get("gender") == "Female", "gender:female"),
        "is the person indian": (lambda p: p.get("country") == "India", "country:India"),
        "is the person american": (lambda p: p.get("country") == "United States", "country:United States"),
        "is the person british": (lambda p: p.get("country") == "United Kingdom", "country:United Kingdom"),
        "is the person an actor": (lambda p: bool(p.get("is_actor")), "role:actor"),
        "is the person a sportsperson": (lambda p: bool(p.get("is_sportsperson")), "role:sportsperson"),
        "is the person a politician": (lambda p: bool(p.get("is_politician")), "role:politician"),
        "is the person an entrepreneur": (lambda p: bool(p.get("is_entrepreneur")), "role:entrepreneur"),
        "is the person a scientist": (lambda p: bool(p.get("is_scientist")), "role:scientist"),
        "is the person famous for movies": (
            lambda p: bool(p.get("is_actor")) or "film" in p.get("occupation", "").lower(),
            "industry:movies",
        ),
        "is the person associated with cricket": (lambda p: p.get("sport") == "Cricket", "sport:Cricket"),
        "is the person associated with football": (lambda p: p.get("sport") == "Football", "sport:Football"),
        "is the person from the entertainment industry": (
            lambda p: p.get("industry") == "Entertainment",
            "industry:Entertainment",
        ),
        "is the person from the technology industry": (
            lambda p: p.get("industry") == "Technology",
            "industry:Technology",
        ),
        "is the person internationally famous": (
            lambda p: bool(p.get("is_internationally_famous")),
            "fame:international",
        ),
    }

    if text in predefined_map:
        return predefined_map[text]

    # Build compound predicates from recognized attributes
    predicates: List[Predicate] = []
    intents: List[str] = []

    # 1. Gender detection (check female/actress before male pronouns to avoid overlap)
    if _has_word(text, ["female", "woman", "women", "girl", "lady", "she", "her", "hers", "actress", "actresses", "businesswoman"]):
        predicates.append(lambda p: p.get("gender") == "Female")
        intents.append("gender:female")
    elif _has_word(text, ["male", "man", "men", "boy", "gentleman", "he", "him", "his", "businessman"]):
        predicates.append(lambda p: p.get("gender") == "Male")
        intents.append("gender:male")

    # 2. Country / nationality detection
    for country, synonyms in COUNTRY_SYNONYMS.items():
        if _has_word(text, synonyms):
            predicates.append(lambda p, c=country: p.get("country") == c)
            intents.append(f"country:{country}")
            break

    # 3. Bollywood / Hollywood special cinema checks
    if _has_word(text, ["bollywood"]):
        predicates.append(
            lambda p: bool(p.get("is_actor"))
            and p.get("country") == "India"
            and (
                "bollywood" in p.get("known_for", "").lower()
                or "bollywood" in p.get("short_bio", "").lower()
                or "hindi" in p.get("short_bio", "").lower()
            )
        )
        intents.append("cinema:bollywood")
    elif _has_word(text, ["hollywood"]):
        predicates.append(
            lambda p: (bool(p.get("is_actor")) or "director" in p.get("profession", "").lower())
            and (
                "hollywood" in p.get("short_bio", "").lower()
                or p.get("country") in ("United States", "United Kingdom", "Australia", "Canada", "Ireland")
            )
        )
        intents.append("cinema:hollywood")

    # 4. Specific sport detection
    matched_sport = False
    for sport_name, synonyms in SPORT_SYNONYMS.items():
        if _has_word(text, synonyms):
            predicates.append(lambda p, s=sport_name: p.get("sport") == s)
            intents.append(f"sport:{sport_name}")
            matched_sport = True
            break

    # 5. General professions & industries
    if _has_word(text, ["actor", "actors", "actress", "actresses", "acting"]):
        predicates.append(lambda p: bool(p.get("is_actor")))
        intents.append("role:actor")
    elif _has_word(text, ["movie", "movies", "film", "films", "cinema"]):
        predicates.append(
            lambda p: bool(p.get("is_actor")) or "film" in p.get("occupation", "").lower()
        )
        intents.append("industry:movies")

    if not matched_sport and _has_word(
        text, ["sportsperson", "sportsman", "sportswoman", "athlete", "athletes", "sports", "sport", "olympic", "olympian"]
    ):
        predicates.append(lambda p: bool(p.get("is_sportsperson")))
        intents.append("role:sportsperson")

    if _has_word(text, ["politician", "politicians", "politics", "political", "leader", "minister", "president"]):
        if _has_word(text, ["prime minister"]):
            predicates.append(lambda p: "prime minister" in p.get("occupation", "").lower())
            intents.append("role:prime_minister")
        elif _has_word(text, ["president"]):
            predicates.append(lambda p: "president" in p.get("occupation", "").lower())
            intents.append("role:president")
        else:
            predicates.append(lambda p: bool(p.get("is_politician")))
            intents.append("role:politician")

    if _has_word(text, ["entrepreneur", "entrepreneurs", "business", "businessman", "businesswoman", "ceo", "founder", "startup", "company"]):
        predicates.append(lambda p: bool(p.get("is_entrepreneur")))
        intents.append("role:entrepreneur")

    if _has_word(text, ["scientist", "scientists", "science", "researcher", "chemist", "physicist", "biologist", "isro", "nasa"]):
        predicates.append(lambda p: bool(p.get("is_scientist")))
        intents.append("role:scientist")

    if _has_word(text, ["astronaut", "space"]):
        predicates.append(lambda p: "astronaut" in p.get("profession", "").lower())
        intents.append("role:astronaut")

    if _has_word(text, ["singer", "singers", "musician", "music", "composer", "playback"]):
        predicates.append(
            lambda p: p.get("profession", "").lower() in ("singer", "music composer", "singer-songwriter")
            or "singer" in p.get("occupation", "").lower()
            or "composer" in p.get("occupation", "").lower()
        )
        intents.append("role:music")

    if _has_word(text, ["director", "filmmaker"]):
        predicates.append(
            lambda p: "director" in p.get("profession", "").lower()
            or "director" in p.get("occupation", "").lower()
        )
        intents.append("role:director")

    if _has_word(text, ["author", "writer", "novelist", "books", "book"]):
        predicates.append(
            lambda p: p.get("profession", "").lower() == "author"
            or "author" in p.get("occupation", "").lower()
        )
        intents.append("role:author")

    if _has_word(text, ["entertainment"]):
        predicates.append(lambda p: p.get("industry") == "Entertainment")
        intents.append("industry:Entertainment")

    if _has_word(text, ["technology", "tech"]):
        predicates.append(lambda p: p.get("industry") == "Technology")
        intents.append("industry:Technology")

    if _has_word(text, ["internationally famous", "worldwide", "global", "globally famous"]):
        predicates.append(lambda p: bool(p.get("is_internationally_famous")))
        intents.append("fame:international")

    if _has_word(text, ["alive", "living"]):
        predicates.append(lambda p: bool(p.get("alive")))
        intents.append("status:alive")

    if not predicates:
        return None

    def combined_predicate(person: Dict) -> bool:
        return all(fn(person) for fn in predicates)

    return combined_predicate, "+".join(intents)
