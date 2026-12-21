import { KPSS_MATEMATIK_DERSLERI } from './matematik/index.js'
import { KPSS_GEOMETRI_DERSLERI } from './geometri/index.js'
import { KPSS_TURKCE_DERSLERI } from './turkce/index.js'
import { KPSS_TARIH_DERSLERI } from './tarih/index.js'
import { KPSS_COGRAFYA_DERSLERI } from './cografya/index.js'
import { KPSS_VATANDASLIK_DERSLERI } from './vatandaslik/index.js'

export const KPSS_LESSONS = [...KPSS_MATEMATIK_DERSLERI, ...KPSS_GEOMETRI_DERSLERI, ...KPSS_TURKCE_DERSLERI, ...KPSS_TARIH_DERSLERI, ...KPSS_COGRAFYA_DERSLERI, ...KPSS_VATANDASLIK_DERSLERI]
