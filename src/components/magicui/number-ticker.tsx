// Source: https://magicui.design/r/number-ticker.json (MIT). Adapted for Flamee.
"use client"

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react"
import { useInView, useMotionValue, useSpring, useReducedMotion } from "motion/react"

import { cn } from "../../lib/utils"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number
  startValue?: number
  direction?: "up" | "down"
  delay?: number
  decimalPlaces?: number
  locale?: string
  animate?: boolean
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  className,
  decimalPlaces = 0,
  locale = 'vi-VN',
  animate = true,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)
  const motionValue = useMotionValue(direction === "down" ? value : startValue)
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 220,
  })
  const isInView = useInView(ref, { once: true, margin: "0px" })
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    let finishTimer: ReturnType<typeof setTimeout> | null = null

    if (!animate || reduceMotion || hasAnimated.current) {
      springValue.jump(direction === 'down' ? startValue : value)
      return
    }

    if (isInView && !reduceMotion) {
      timer = setTimeout(() => {
        hasAnimated.current = true
        motionValue.set(direction === "down" ? startValue : value)
      }, delay * 1000)
      // End on the exact value within 900ms, including large currency figures.
      finishTimer = setTimeout(() => {
        springValue.jump(direction === "down" ? startValue : value)
      }, delay * 1000 + 900)
    }

    return () => {
      if (timer !== null) {
        clearTimeout(timer)
      }
      if (finishTimer !== null) clearTimeout(finishTimer)
    }
  }, [motionValue, springValue, isInView, delay, value, direction, startValue, reduceMotion, animate])

  useEffect(
    () =>
      springValue.on("change", (latest) => {
        if (reduceMotion) return
        if (ref.current) {
          ref.current.textContent = Intl.NumberFormat(locale, {
            minimumFractionDigits: decimalPlaces,
            maximumFractionDigits: decimalPlaces,
          }).format(Number(latest.toFixed(decimalPlaces)))
        }
      }),
    [springValue, decimalPlaces, locale, reduceMotion]
  )

  return (
    <span
      ref={ref}
      aria-label={Intl.NumberFormat(locale, { maximumFractionDigits: decimalPlaces }).format(value)}
      className={cn(
        "inline-block tabular-nums",
        className
      )}
      {...props}
    >
      {reduceMotion || !animate || hasAnimated.current ? Intl.NumberFormat(locale, {maximumFractionDigits: decimalPlaces}).format(value) : startValue}
    </span>
  )
}

