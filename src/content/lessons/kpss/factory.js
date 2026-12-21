const blockId = (slug, name) => slug + '-' + name

/** KPSS Genel Kültür için kısa anlatım, kanıta dayalı örnek ve bağımsız uygulama. */
export function createKpssKnowledgeLesson(spec) {
  const {
    slug, subject, topic, order, minutes, prerequisites, outcomes, lead,
    introduction, why, concepts, quickFacts, table, method, examples,
    traps, checkpoints, simulations, quizzes, finalFacts, next,
  } = spec
  return {
    slug, placement: { examType: 'KPSS', subject, topic }, order: 1,
    partLabel: 'KPSS Lisans · Genel Kültür', learningMode: 'interactive',
    qualityProfile: 'kpss', title: topic, subtitle: lead,
    document: {
      version: 2, estimated_minutes: minutes, prerequisites, outcomes,
      sections: [
        { id: blockId(slug, 'giris'), kind: 'opening', title: topic, blocks: [
          { id: blockId(slug, 'anlatim'), type: 'prose', body: introduction },
          { id: blockId(slug, 'neden'), type: 'why', question: why.question, body: why.body },
        ] },
        { id: blockId(slug, 'kavram'), kind: 'build', title: 'Kavramı netleştir', blocks: [
          ...concepts.map((item, index) => ({ id: blockId(slug, 'kavram-' + index), type: 'concept', ...item })),
          { id: blockId(slug, 'haplar'), type: 'summary', title: 'Hemen hatırla', points: quickFacts },
        ] },
        { id: blockId(slug, 'ayrim'), kind: 'build', title: method.title, blocks: [
          { id: blockId(slug, 'tablo'), type: 'table', ...table },
          { id: blockId(slug, 'yontem'), type: 'process', ...method },
        ] },
        { id: blockId(slug, 'ornekler'), kind: 'practice', title: 'Çözümlü örnekler', blocks: [
          ...examples.map((item, index) => ({ id: blockId(slug, 'ornek-' + index), type: 'worked_example', ...item })),
          ...traps.map((item, index) => ({ id: blockId(slug, 'hata-' + index), type: 'trap', ...item })),
        ] },
        { id: blockId(slug, 'deneme'), kind: 'practice', title: 'Şimdi kendin çöz', blocks: checkpoints.map((item, index) => ({ id: blockId(slug, 'kontrol-' + index), type: 'checkpoint', ...item })) },
        { id: blockId(slug, 'sinav'), kind: 'practice', title: 'KPSS sorusunda uygula', lead: 'Özgün soru; çıkmış ÖSYM sorusu değildir.', blocks: simulations.map((item, index) => ({ id: blockId(slug, 'sim-' + index), type: 'osym_simulation', exam: 'KPSS', ...item })) },
        { id: blockId(slug, 'kapanis'), kind: 'close', title: 'Hızlı tekrar', blocks: [
          { id: blockId(slug, 'ozet'), type: 'summary', title: 'Nokta atışı bilgiler', points: finalFacts },
          ...quizzes.map((item, index) => ({ id: blockId(slug, 'quiz-' + index), type: 'quiz', ...item })),
          { id: blockId(slug, 'sonraki'), type: 'next_step', body: next.body, topics: next.topics },
        ] },
      ],
    },
  }
}

export const kpssExample = (level, title, prompt, steps, answer, takeaway) => ({
  title: 'Seviye ' + level + ' · ' + title, prompt,
  steps: steps.map(([title, body]) => ({ title, body })), answer, takeaway,
})
