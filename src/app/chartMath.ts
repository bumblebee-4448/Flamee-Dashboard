export function chartDayAt(pointerX: number, width: number, left: number, right: number) {
  const plotWidth = Math.max(1, width - left - right);
  return Math.max(1, Math.min(31, Math.round((pointerX - left) / plotWidth * 30) + 1));
}

export function tooltipPosition(pointerX: number, pointerY: number, containerWidth: number, containerHeight: number, tooltipWidth: number, tooltipHeight: number) {
  const edge = 8;
  const desiredX = pointerX + tooltipWidth + 18 <= containerWidth - edge ? pointerX + 18 : pointerX - tooltipWidth - 18;
  return {
    left: Math.max(edge, Math.min(desiredX, containerWidth - tooltipWidth - edge)),
    top: Math.max(edge, Math.min(pointerY - 18, containerHeight - tooltipHeight - edge)),
  };
}
