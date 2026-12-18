from sqlalchemy.orm import Session
from backend.models import Product

DEFAULT_PRODUCTS = [
    {
        "name": "Classic Cold Coffee",
        "category": "Snacks & Drinks",
        "price": 45.0,
        "stock": 24,
        "unit": "250 ml",
        "description": "Chilled creamy cold coffee for late-night study sessions.",
        "emoji": "☕",
    },
    {
        "name": "Salted Potato Chips",
        "category": "Snacks & Drinks",
        "price": 20.0,
        "stock": 40,
        "unit": "52 g",
        "description": "Crispy classic salted chips, ideal for sharing.",
        "emoji": "🥔",
    },
    {
        "name": "Instant Masala Noodles",
        "category": "Instant Food",
        "price": 15.0,
        "stock": 60,
        "unit": "70 g",
        "description": "Ready in 2 minutes—hostel midnight staple.",
        "emoji": "🍜",
    },
    {
        "name": "Cup Soup (Sweet Corn)",
        "category": "Instant Food",
        "price": 30.0,
        "stock": 30,
        "unit": "1 cup",
        "description": "Warm, comforting sweet corn soup with crunchy croutons.",
        "emoji": "🍲",
    },
    {
        "name": "Ruled Spiral Notebook",
        "category": "Stationery",
        "price": 65.0,
        "stock": 25,
        "unit": "200 pages",
        "description": "A4 single-ruled spiral notebook with thick pages.",
        "emoji": "📓",
    },
    {
        "name": "Gel Pen Pack (Blue)",
        "category": "Stationery",
        "price": 50.0,
        "stock": 35,
        "unit": "5 pens",
        "description": "Smooth waterproof gel pens for exams and notes.",
        "emoji": "🖊️",
    },
    {
        "name": "Aloe Fresh Face Wash",
        "category": "Daily Essentials",
        "price": 95.0,
        "stock": 18,
        "unit": "100 ml",
        "description": "Gentle daily cleanser with soothing aloe vera.",
        "emoji": "🧴",
    },
    {
        "name": "Detergent Powder Pouch",
        "category": "Daily Essentials",
        "price": 40.0,
        "stock": 22,
        "unit": "500 g",
        "description": "Fresh scent laundry detergent for hostel washes.",
        "emoji": "🧺",
    },
    {
        "name": "Hostel Combo Kit",
        "category": "Quick Pickup",
        "price": 120.0,
        "stock": 12,
        "unit": "1 pack",
        "description": "Noodles + cold coffee + chips + pen ready to grab.",
        "emoji": "🎒",
    },
    {
        "name": "Exam Night Pack",
        "category": "Quick Pickup",
        "price": 149.0,
        "stock": 10,
        "unit": "1 pack",
        "description": "2 cold coffees, soup cup, and energy bar bundle.",
        "emoji": "⚡",
    },
]


def seed_products(db: Session):
    if db.query(Product).count() == 0:
        for item in DEFAULT_PRODUCTS:
            db.add(Product(**item))
        db.commit()