import React, { useEffect, useRef } from 'react'
import { Check, Heart } from 'lucide-react'
import type { Product } from '../../types'

export interface AddNoticeData {
  id: number
  product: Product
  target: 'cart' | 'wishlist'
}

interface AddNoticeProps {
  notice: AddNoticeData
  setNotice: (notice: AddNoticeData | null) => void
}

const HOLD_MS = 1000
const FLY_MS = 650

export const AddNotice: React.FC<AddNoticeProps> = ({ notice, setNotice }) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const { product, target } = notice

  useEffect(() => {
    let flight: Animation | undefined
    const timer = setTimeout(() => {
      const card = cardRef.current
      const icon = document.querySelector(`[data-fly-target="${target}"]`)
      if (!card || !icon || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setNotice(null)
        return
      }
      const from = card.getBoundingClientRect()
      const to = icon.getBoundingClientRect()
      const dx = to.left + to.width / 2 - (from.left + from.width / 2)
      const dy = to.top + to.height / 2 - (from.top + from.height / 2)
      flight = card.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.7}px) scale(0.45)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.4 },
        ],
        { duration: FLY_MS, easing: 'ease-in', fill: 'forwards' }
      )
      flight.onfinish = () => {
        icon.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 300)
        setNotice(null)
      }
    }, HOLD_MS)
    return () => {
      clearTimeout(timer)
      flight?.cancel()
    }
  }, [target, setNotice])

  return (
    <div className="add-notice-layer" role="status">
      <div className="add-notice-card" ref={cardRef}>
        <img src={product.image} alt="" />
        <span className={`add-notice-label ${target}`}>
          {target === 'cart' ? <Check size={15} /> : <Heart size={15} fill="currentColor" />}
          {target === 'cart' ? 'Đã thêm vào giỏ hàng' : 'Đã thêm vào yêu thích'}
        </span>
        <b>{product.name}</b>
      </div>
    </div>
  )
}
