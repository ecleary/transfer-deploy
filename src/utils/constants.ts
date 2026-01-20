/**
 * Scrollbar appears when item count exceeds this threshold.
 * Calculation: container max 550px, items 55px + 10px gap
 * 8 items = 8×55 + 7×10 = 510px (fits)
 * 9 items = 9×55 + 8×10 = 575px (exceeds container)
 */
export const SCROLLBAR_ITEM_THRESHOLD = 8
