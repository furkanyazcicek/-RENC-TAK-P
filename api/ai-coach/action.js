import { guardedModuleHandler } from '../_lib/moduleGate.js'
/**
 * POST /api/ai-coach/action
 *
 * Kullanıcı bir aksiyon kartındaki butona bastığında çalışır — yani
 * AI'ın önerdiği yazma işlemi ANCAK BURADA gerçekleşir.
 *
 * Gövde: { action: { type, payload }, conversationId? }
 *
 * GÜVENLİK
 *  - `student_id` her zaman JWT'den alınır; gövdedeki hiçbir kimlik alanı
 *    okunmaz.
 *  - `executeAction` gövdedeki her alanı yeniden doğrular; istemci sahte
 *    bir aksiyon üretse bile yapabileceği en fazla şey, arayüzden zaten
 *    yapabildiği bir kaydı kendi hesabına eklemektir.
 *  - Yalnız açık onaylı tercih unutma işlemi silme yapabilir; öğrenci kapsamı
 *    ve beyaz liste sunucuda yeniden doğrulanır. Başka kullanıcıya dokunulmaz.
 */

import { authenticate } from '../_lib/auth.js'
import { logError, sendError } from '../_lib/errors.js'
import { executeAction } from '../_lib/tools.js'
import { applyCoachDatabaseGate, resolveCoachActionMode, resolveLearningRollout } from '../_lib/learning/rollout.js'
import { isPaidChatEnabled } from '../_lib/paidChatGate.js'
import { isFreeCoachEnabled, isFreeCoachWritesEnabled, ownFreeCoachWrites } from '../_lib/freeCoachGate.js'

const ALLOWED_TYPES = new Set([
  'accept_coaching_recommendation',
  'reject_coaching_recommendation',
  'transition_coaching_task',
  'refresh_coaching_outcome',
  'report_coaching_feedback',
  'create_study_plan',
  'log_study_session',
  'update_student_memory',
  'forget_student_memory',
  'complete_study_task',
])

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendError(res, 405, 'invalid_request')
  }

  const auth = await authenticate(req)
  if (!auth.ok) return sendError(res, auth.status, auth.code)

  const { user, supabase } = auth

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body
  const action = body?.action

  if (!action || typeof action !== 'object' || !ALLOWED_TYPES.has(action.type)) {
    return sendError(res, 400, 'action_invalid')
  }

  const rollout = await applyCoachDatabaseGate(supabase,
    resolveLearningRollout({ studentId: user.id, sourceCode: 'ai_coach_actions' }))
  let actionMode = resolveCoachActionMode(rollout, action.type)
  if (!isPaidChatEnabled()) {
    if (!isFreeCoachEnabled() || !isFreeCoachWritesEnabled()) actionMode = 'denied'
    else actionMode = await ownFreeCoachWrites(supabase) ? 'modern' : 'denied'
  }
  if (actionMode === 'denied') return sendError(res, 503, 'feature_temporarily_unavailable')

  try {
    const outcome = await executeAction(supabase, user.id, action, { legacy: actionMode === 'legacy' })
    if (!outcome.ok) {
      const status = outcome.code === 'action_not_found' ? 404 : 400
      return sendError(res, status, outcome.code)
    }

    return res.status(200).json({
      ok: true,
      message: outcome.message,
      result: outcome.result ?? null,
    })
  } catch (error) {
    logError('action', error, { type: action.type })
    return sendError(res, 500, 'database_error')
  }
}

function safeParse(value) {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export default guardedModuleHandler('aiCoach', handler)
