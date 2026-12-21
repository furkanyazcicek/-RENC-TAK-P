/** KPSS Lisans Genel Yetenek için kısa, akıl yürütme odaklı ders yapısı. */
const id = (slug, part) => slug + '-' + part
const exampleLevel = (example) => Number(/^Seviye (\d+)/.exec(example.title)?.[1] ?? 99)

export function createKpssMathLesson(spec) {
  const {
    slug, topic, subject = 'Matematik', minutes, prerequisites, outcomes, lead, introduction,
    why, concepts, diagram, quickFacts, method, formula, examples, traps,
    checkpoints, simulation, simulations = [], quizzes, finalFacts, next,
  } = spec

  return {
    slug,
    placement: { examType: 'KPSS', subject, topic },
    order: 1,
    partLabel: 'KPSS Lisans · Genel Yetenek',
    learningMode: 'interactive',
    qualityProfile: 'math',
    title: topic,
    subtitle: lead,
    document: {
      version: 2,
      estimated_minutes: minutes,
      prerequisites,
      outcomes,
      sections: [
        {
          id: id(slug, 'giris'), kind: 'opening', title: topic,
          blocks: [
            { id: id(slug, 'anlatim'), type: 'prose', body: introduction },
            { id: id(slug, 'neden'), type: 'why', question: why.question, body: why.body },
          ],
        },
        {
          id: id(slug, 'temel'), kind: 'build', title: 'Kavramı netleştir',
          blocks: [
            ...concepts.map((item, index) => ({ id: id(slug, 'kavram-' + (index + 1)), type: 'concept', ...item })),
            ...(diagram ? [{ id: id(slug, 'sekil'), type: 'figure', image_url: diagram.image_url, image_width: 720, image_height: 360, title: diagram.title, caption: diagram.caption, alt: diagram.alt, width: 'text' }] : []),
            { id: id(slug, 'haplar'), type: 'summary', title: 'Hemen hatırla', points: quickFacts },
          ],
        },
        {
          id: id(slug, 'yontem'), kind: 'build', title: method.title,
          blocks: [
            { id: id(slug, 'karar'), type: 'decision_tree', intro: method.intro, checks: method.checks, takeaway: method.takeaway },
            { id: id(slug, 'formul'), type: 'formula', ...formula, variables: formula.variables?.map(({ symbol, meaning }) => ({ symbol, description: meaning })) },
          ],
        },
        {
          id: id(slug, 'ornek'), kind: 'practice', title: 'Çözümlü örnekler',
          blocks: [
            ...examples
              .map((item, index) => ({ id: id(slug, 'ornek-' + (index + 1)), type: 'worked_example', ...item }))
              .sort((a, b) => exampleLevel(a) - exampleLevel(b)),
            ...traps.map((item, index) => ({ id: id(slug, 'hata-' + (index + 1)), type: 'trap', ...item })),
          ],
        },
        {
          id: id(slug, 'deneme'), kind: 'practice', title: 'Şimdi kendin çöz',
          blocks: checkpoints.map((item, index) => ({ id: id(slug, 'kontrol-' + (index + 1)), type: 'checkpoint', ...item })),
        },
        {
          id: id(slug, 'sinav'), kind: 'practice', title: 'KPSS sorusunda uygula',
          lead: 'Özgün soru; çıkmış ÖSYM sorusu değildir.',
          blocks: [
            { id: id(slug, 'uygulama'), type: 'osym_simulation', exam: 'KPSS', ...simulation },
            ...simulations.map((item, index) => ({ id: id(slug, 'uygulama-' + (index + 2)), type: 'osym_simulation', exam: 'KPSS', ...item })),
          ],
        },
        {
          id: id(slug, 'kapanis'), kind: 'close', title: 'Hızlı tekrar',
          blocks: [
            { id: id(slug, 'son-haplar'), type: 'summary', title: 'Nokta atışı bilgiler', points: finalFacts },
            ...quizzes.map((item, index) => ({ id: id(slug, 'quiz-' + (index + 1)), type: 'quiz', ...item })),
            { id: id(slug, 'sonraki'), type: 'next_step', body: next.body, topics: next.topics },
          ],
        },
      ],
    },
  }
}
