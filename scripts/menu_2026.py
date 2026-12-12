"""Обновление банкетного меню 2026. Повторный запуск ставит те же значения."""

from __future__ import annotations

PRICES = {
    "cuts-2": "850",
    "cuts-7": "120",
    "cuts-9": "250",
    "cuts-10": "250",
    "cuts-11": "150",
    "cuts-12": "300",
    "cuts-13": "1800",
    "salads-1": "450",
    "salads-4": "550",
    "salads-5": "450",
    "salads-6": "550",
    "salads-7": "550",
    "salads-8": "450",
    "salads-9": "550",
    "salads-10": "650",
    "salads-11": "600",
    "salads-12": "650",
    "salads-15": "500",
    "hot-appetizers-0": "300",
    "hot-appetizers-1": "450",
    "hot-appetizers-2": "600",
    "hot-appetizers-3": "600",
    "meat-0": "600",
    "meat-1": "400",
    "meat-2": "600",
    "meat-3": "550",
    "meat-4": "450",
    "meat-5": "850",
    "meat-6": "550",
    "meat-8": "350",
    "meat-10": "450",
    "meat-11": "700",
    "meat-15": "900",
    "meat-16": "700",
    "meat-17": "850",
    "meat-18": "850",
    "fish-sides-1": "900",
    "fish-sides-2": "800",
    "fish-sides-4": "650",
    "pancakes-0": "350",
    "pancakes-1": "200",
}

REMOVE_IDS = {"cuts-3"}

NEW_CUTLET = {
    "id": "meat-20",
    "categoryId": "meat",
    "name": "Куриные отбивные с баклажанами и сыром моцареллой",
    "description": "Куриная отбивная с баклажаном и моцареллой",
    "portion": "1/200",
    "price": "450",
    "image": "/images/menu/meat-20-otbivnye-baklazhan.jpg",
}


def apply_menu(dishes: list[dict]) -> list[dict]:
    out: list[dict] = []
    inserted = any(d.get("id") == NEW_CUTLET["id"] for d in dishes)
    for dish in dishes:
        dish_id = dish.get("id")
        if dish_id in REMOVE_IDS:
            continue
        item = dict(dish)
        if dish_id in PRICES:
            item["price"] = PRICES[dish_id]
        if dish_id == "cuts-6":
            item.update(
                {
                    "name": "Помидоры с лакомкой",
                    "description": "Помидоры с сырным соусом",
                    "portion": "1/200 (5 шт.)",
                    "price": "500",
                    "image": "/images/menu/cuts-07-pomidory-lakomka-2.jpg",
                }
            )
        elif dish_id == "salads-14":
            item.update(
                {
                    "name": "Салат тёплый из баклажанов",
                    "description": "Баклажаны, помидоры черри, болгарский перец, салат микс, кунжут, соус",
                    "portion": "1/200",
                    "price": "450",
                    "image": "/images/menu/salad-15-baklazhany-teplye.jpg",
                }
            )
        elif dish_id == "hot-appetizers-3":
            item["portion"] = "1/250"
        elif dish_id == "meat-2":
            item["portion"] = "1/280"
        elif dish_id == "fish-sides-3":
            item["name"] = "Рыба (горбуша) с лимоном и моцареллой"
            item["description"] = "Горбуша, лимон, сыр моцарелла"
            item["portion"] = "1/180"
        elif str(item.get("name", "")).startswith("Сырники"):
            item["portion"] = "2 шт."
            item["description"] = "Со сметаной, джемом и шоколадом"
        out.append(item)
        if dish_id == "meat-2" and not inserted:
            out.append(dict(NEW_CUTLET))
            inserted = True
    if not inserted:
        out.append(dict(NEW_CUTLET))
    return out
