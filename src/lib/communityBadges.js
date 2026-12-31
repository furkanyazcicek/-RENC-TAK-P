export function communityBadges(stats, earnedPoints = 0) {
  return [
    { id: 'first-solution', name: 'İlk çözüm', earned: stats.solutions >= 1, progress: `${Math.min(stats.solutions, 1)}/1 çözüm`, tone: 'blue', requirement: 'İlk yayınlanan çözüm' },
    { id: 'points-50', name: 'İlk 50 soru puanı', earned: earnedPoints >= 50, progress: `${Math.min(earnedPoints, 50)}/50 soru puanı`, tone: 'gold', requirement: '50 soru puanı kazan' },
    { id: 'helper', name: 'Yardımsever', earned: stats.solutions >= 10, progress: `${Math.min(stats.solutions, 10)}/10 çözüm`, tone: 'blue', requirement: '10 çözüm paylaş' },
    { id: 'best-solution', name: 'En iyi çözüm', earned: stats.best >= 1, progress: `${Math.min(stats.best, 1)}/1 seçim`, tone: 'gold', requirement: 'En iyi çözümü kazan' },
    { id: 'community-star', name: 'Topluluk yıldızı', earned: stats.xp >= 100, progress: `${Math.min(stats.xp, 100)}/100 tecrübe`, tone: 'blue', requirement: '100 tecrübe kazan' },
  ]
}
