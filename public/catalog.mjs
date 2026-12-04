export const products = [
  {
    "id": "karak-5",
    "name": "Karak",
    "flavour": "Masala",
    "collection": "tea",
    "unitPrice": 30,
    "description": "A warmly spiced masala chai.",
    "format": "cup",
    "pack": 5,
    "price": 150,
    "label": "Karak · Pack of 5"
  },
  {
    "id": "karak-10",
    "name": "Karak",
    "flavour": "Masala",
    "collection": "tea",
    "unitPrice": 30,
    "description": "A warmly spiced masala chai.",
    "format": "cup",
    "pack": 10,
    "price": 300,
    "label": "Karak · Pack of 10"
  },
  {
    "id": "sufi-5",
    "name": "Sufi",
    "flavour": "Rose",
    "collection": "tea",
    "unitPrice": 30,
    "description": "Chai with a fragrant rose note.",
    "format": "cup",
    "pack": 5,
    "price": 150,
    "label": "Sufi · Pack of 5"
  },
  {
    "id": "sufi-10",
    "name": "Sufi",
    "flavour": "Rose",
    "collection": "tea",
    "unitPrice": 30,
    "description": "Chai with a fragrant rose note.",
    "format": "cup",
    "pack": 10,
    "price": 300,
    "label": "Sufi · Pack of 10"
  },
  {
    "id": "ginz-5",
    "name": "Ginz",
    "flavour": "Ginger",
    "collection": "tea",
    "unitPrice": 30,
    "description": "A lively chai with a ginger kick.",
    "format": "cup",
    "pack": 5,
    "price": 150,
    "label": "Ginz · Pack of 5"
  },
  {
    "id": "ginz-10",
    "name": "Ginz",
    "flavour": "Ginger",
    "collection": "tea",
    "unitPrice": 30,
    "description": "A lively chai with a ginger kick.",
    "format": "cup",
    "pack": 10,
    "price": 300,
    "label": "Ginz · Pack of 10"
  },
  {
    "id": "koka-5",
    "name": "Koka",
    "flavour": "Chocolate",
    "collection": "tea",
    "unitPrice": 30,
    "description": "A chai with a chocolate twist.",
    "format": "cup",
    "pack": 5,
    "price": 150,
    "label": "Koka · Pack of 5"
  },
  {
    "id": "koka-10",
    "name": "Koka",
    "flavour": "Chocolate",
    "collection": "tea",
    "unitPrice": 30,
    "description": "A chai with a chocolate twist.",
    "format": "cup",
    "pack": 10,
    "price": 300,
    "label": "Koka · Pack of 10"
  },
  {
    "id": "vanni-5",
    "name": "Vanni",
    "flavour": "Vanilla",
    "collection": "coffee",
    "unitPrice": 40,
    "description": "Coffee with a soft vanilla finish.",
    "format": "cup",
    "pack": 5,
    "price": 200,
    "label": "Vanni · Pack of 5"
  },
  {
    "id": "vanni-10",
    "name": "Vanni",
    "flavour": "Vanilla",
    "collection": "coffee",
    "unitPrice": 40,
    "description": "Coffee with a soft vanilla finish.",
    "format": "cup",
    "pack": 10,
    "price": 400,
    "label": "Vanni · Pack of 10"
  },
  {
    "id": "natkhat-5",
    "name": "Natkhat",
    "flavour": "Hazelnut",
    "collection": "coffee",
    "unitPrice": 40,
    "description": "Coffee with a roasted hazelnut note.",
    "format": "cup",
    "pack": 5,
    "price": 200,
    "label": "Natkhat · Pack of 5"
  },
  {
    "id": "natkhat-10",
    "name": "Natkhat",
    "flavour": "Hazelnut",
    "collection": "coffee",
    "unitPrice": 40,
    "description": "Coffee with a roasted hazelnut note.",
    "format": "cup",
    "pack": 10,
    "price": 400,
    "label": "Natkhat · Pack of 10"
  },
  {
    "id": "karak-trial-1",
    "label": "Karak · 1 trial cup",
    "price": 50
  },
  {
    "id": "karak-trial-2",
    "label": "Karak · 2 trial cups",
    "price": 70
  },
  {
    "id": "sufi-trial-1",
    "label": "Sufi · 1 trial cup",
    "price": 50
  },
  {
    "id": "sufi-trial-2",
    "label": "Sufi · 2 trial cups",
    "price": 70
  },
  {
    "id": "ginz-trial-1",
    "label": "Ginz · 1 trial cup",
    "price": 50
  },
  {
    "id": "ginz-trial-2",
    "label": "Ginz · 2 trial cups",
    "price": 70
  },
  {
    "id": "koka-trial-1",
    "label": "Koka · 1 trial cup",
    "price": 50
  },
  {
    "id": "koka-trial-2",
    "label": "Koka · 2 trial cups",
    "price": 70
  },
  {
    "id": "vanni-trial-1",
    "label": "Vanni · 1 trial cup",
    "price": 50
  },
  {
    "id": "vanni-trial-2",
    "label": "Vanni · 2 trial cups",
    "price": 90
  },
  {
    "id": "natkhat-trial-1",
    "label": "Natkhat · 1 trial cup",
    "price": 50
  },
  {
    "id": "natkhat-trial-2",
    "label": "Natkhat · 2 trial cups",
    "price": 90
  },
  {
    "id": "gift-box",
    "label": "IZIH Gift Box",
    "price": 999
  }
];
export const deliveryPins = ["452001","452002","452003","452005","452006","452007","452008","452009","452010","452011","452012","452013","452014","452015","452016","452018","452020","452021","452022","452023","452024","452025","452026","452027"];
export function orderTotals(subtotal) {
 const delivery = subtotal > 0 && subtotal <= 100 ? 20 : 0;
 return {subtotal, delivery, total: subtotal + delivery};
}
