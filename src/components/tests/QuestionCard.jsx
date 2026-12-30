import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, X } from '../ui/ArtIcon.js'
import { MathText } from '../aiSolve/MathRenderer'
import { splitQuestionMedia } from '../../lib/questionMedia'

function QuestionIllustration({ item }) {
  const [failed, setFailed] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    setFailed(false)
    setExpanded(false)
  }, [item.src])

  useEffect(() => {
    if (!expanded) return undefined
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const keepFocusInDialog = (event) => {
      if (event.key === 'Escape') setExpanded(false)
      if (event.key === 'Tab') {
        event.preventDefault()
        closeButtonRef.current?.focus()
      }
    }
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    document.addEventListener('keydown', keepFocusInDialog)
    return () => {
      document.removeEventListener('keydown', keepFocusInDialog)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [expanded])

  if (failed) {
    return (
      <div className="mb-5 rounded-input border border-warning-500/25 bg-warning-500/10 p-4" role="status">
        <p className="text-sm font-semibold text-ink">Soru görseli yüklenemedi.</p>
        <p className="mt-1 text-xs leading-relaxed text-ink/60">{item.alt}</p>
      </div>
    )
  }

  return (
    <>
      <figure className="relative mb-5 flex w-full justify-center overflow-hidden rounded-input bg-surface-muted/50 p-3 ring-1 ring-inset ring-line">
        <button
          type="button"
          className="focus-ring group flex w-full cursor-zoom-in flex-col items-center rounded-lg"
          onClick={() => setExpanded(true)}
          aria-label={`Görseli büyüt: ${item.alt}`}
        >
          <img
            src={item.src}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            className="block max-h-80 max-w-full object-contain"
            onError={() => setFailed(true)}
          />
          <span className="mt-2 inline-flex min-h-9 items-center gap-1.5 self-end rounded-full bg-surface px-3 text-xs font-semibold text-ink shadow-sm ring-1 ring-line transition-colors group-hover:bg-surface-muted">
            <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
            Büyüt
          </span>
        </button>
      </figure>

      {expanded && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/75 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Soru görseli yakın görünümü"
          onClick={() => setExpanded(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-6xl overflow-auto rounded-2xl bg-surface p-4 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky left-0 top-0 z-10 mb-3 flex items-center justify-between gap-3 rounded-xl bg-surface/95 px-1 py-1 backdrop-blur">
              <p className="text-xs font-medium text-ink/60 sm:text-sm">Yakın görünüm · Dar ekranda yatay kaydırabilirsin</p>
              <button
                ref={closeButtonRef}
                type="button"
                className="focus-ring inline-flex h-11 w-11 flex-none items-center justify-center rounded-full bg-surface-muted text-ink transition-colors hover:bg-line"
                onClick={() => setExpanded(false)}
                aria-label="Yakın görünümü kapat"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <img
              src={item.src}
              alt={item.alt}
              className="mx-auto block h-auto min-w-[44rem] max-w-none sm:min-w-0 sm:max-w-full"
            />
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

export default function QuestionCard({ question, index, selectedOptionId, onSelectOption, disabled, showCorrect, correctOptionId, explanation }) {
  if (!question) return null

  const questionText = question.questionText || question.question || ''
  const questionContent = useMemo(
    () => splitQuestionMedia(questionText, question.assetBasePath),
    [question.assetBasePath, questionText]
  )

  return (
    <div className="flex min-w-0 flex-col gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      {/* Soru Metni */}
      <div className="flex min-w-0 gap-3 sm:gap-4">
        {index !== undefined && (
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand/10 font-bold text-brand">
            {index + 1}
          </div>
        )}
        <div className="min-w-0 flex-1 pt-1.5">
          {questionContent.media.map((item) => <QuestionIllustration key={item.src} item={item} />)}
          <div className="whitespace-pre-line text-base font-medium leading-relaxed text-foreground sm:text-lg">
            <MathText text={questionContent.text} />
          </div>
        </div>
      </div>

      {/* Şıklar */}
      <div className="flex flex-col gap-3 pl-0 sm:pl-14">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id
          const isCorrect = showCorrect && option.id === correctOptionId
          const isWrongSelected = showCorrect && isSelected && option.id !== correctOptionId

          let borderClass = 'border-line bg-surface hover:bg-surface-muted'
          let circleClass = 'bg-surface-muted text-muted border-line'

          if (showCorrect) {
            if (isCorrect) {
              borderClass = 'border-success bg-success/5 ring-1 ring-success/20'
              circleClass = 'bg-success text-white border-success'
            } else if (isWrongSelected) {
              borderClass = 'border-danger bg-danger/5 ring-1 ring-danger/20'
              circleClass = 'bg-danger text-white border-danger'
            } else {
              borderClass = 'border-line bg-surface opacity-50'
            }
          } else if (isSelected) {
            borderClass = 'border-brand bg-brand/5 ring-1 ring-brand/20'
            circleClass = 'bg-brand text-white border-brand'
          }

          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled || showCorrect}
              onClick={() => onSelectOption && onSelectOption(option.id)}
              aria-pressed={!showCorrect ? isSelected : undefined}
              className={`focus-ring flex min-h-11 items-start gap-4 rounded-xl border p-4 text-left transition-all ${borderClass}`}
            >
              <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full font-semibold border ${circleClass}`}>
                {option.id}
              </div>
              <div className="pt-1 text-foreground leading-relaxed">
                <MathText text={option.text} />
              </div>
            </button>
          )
        })}
      </div>
      
      {/* Çözüm / Açıklama */}
      {showCorrect && explanation && (
        <div className="mt-4 pl-0 sm:pl-14">
          <div className="p-4 bg-brand/5 border border-brand/10 rounded-xl text-sm leading-relaxed text-foreground">
            <div className="font-semibold text-brand mb-1">Çözüm:</div>
            <MathText text={typeof explanation === 'string' ? explanation : ''} />
          </div>
        </div>
      )}
    </div>
  )
}
