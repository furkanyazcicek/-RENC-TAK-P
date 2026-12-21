import { moduleApiEnabled } from '../../src/lib/productScope.js'

// Uygulama kapsamı sunucuda da uygulanır. Girişten, veri okumadan,
// kota rezervasyonundan ve sağlayıcı çağrısından önce kapalı dön.
export function guardedModuleHandler(id, handler) {
  return async function moduleHandler(req, res) {
    if (moduleApiEnabled(id)) return handler(req, res)
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(403).json({
      error: { code: 'module_disabled', message: 'Bu özellik DRKOÇ’un ilk sürümünde kullanıma kapalı.' },
    })
  }
}
