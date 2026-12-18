import { useEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { bagSrc } from './Img'

// Live 3D bag on the product page. Falls back to the pre-rendered still without WebGL.
export default function BagViewer({ product }) {
  const { ui } = useLang()
  const canvas = useRef(null)
  const [state, setState] = useState('loading')
  useEffect(() => {
    let stage = null, dead = false
    Promise.all([import('../three/bag.js'), document.fonts?.ready]).then(([{ createBagStage }]) => {
      if (dead) return
      try { stage = createBagStage(canvas.current); stage.set(product); stage.start(); setState('ready') } catch (e) { setState('fallback') }
    })
    return () => { dead = true; stage?.dispose() }
  }, [product.slug])
  return (
    <div className={`bagv bagv--${state}`} style={{ '--paper': product.bag.paper }}>
      <img className="bagv__still" src={bagSrc(product.slug, 1200)} alt="" aria-hidden={state === 'ready'} />
      <canvas ref={canvas} className="bagv__canvas" data-cursor={ui('drag')} aria-label={ui('dragToTurn')} role="img" />
      <span className="bagv__hint mono">↔ {ui('dragToTurn')}</span>
    </div>
  )
}
