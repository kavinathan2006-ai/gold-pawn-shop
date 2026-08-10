// Single source of truth for the Purity and Item Type dropdown options,
// keyed by metal type ("Gold" | "Silver"). Used by the loan entry/edit
// form and by the customer filter UI, so the two never drift apart.

export const PURITY_OPTIONS = {
  Gold: [
    "24K (99.9%)",
    "22K (91.6%)",
    "21K (87.5%)",
    "18K (75%)",
    "14K (58.5%)",
    "10K (41.7%)",
    "Other",
  ],
  Silver: [
    "Fine Silver (999)",
    "Britannia Silver (958)",
    "Sterling Silver (925)",
    "Coin Silver (900)",
    "Silver Alloy",
    "Other",
  ],
};

export const ITEM_TYPE_OPTIONS = {
  Gold: [
    "Ring",
    "Chain",
    "Necklace",
    "Pendant",
    "Bracelet",
    "Bangle",
    "Earrings",
    "Nose Ring",
    "Mangalsutra",
    "Coin",
    "Bar",
    "Biscuit",
    "Idol",
    "Watch",
    "Waist Chain",
    "Locket",
    "Antique Jewellery",
    "Scrap Gold",
    "Other",
  ],
  Silver: [
    "Ring",
    "Chain",
    "Anklet",
    "Bracelet",
    "Bangle",
    "Coin",
    "Bar",
    "Idol",
    "Lamp",
    "Plate",
    "Bowl",
    "Spoon",
    "Glass",
    "Pooja Items",
    "Ornament",
    "Scrap Silver",
    "Other",
  ],
};

export function getPurityOptions(metalType) {
  return PURITY_OPTIONS[metalType] || [];
}

export function getItemTypeOptions(metalType) {
  return ITEM_TYPE_OPTIONS[metalType] || [];
}