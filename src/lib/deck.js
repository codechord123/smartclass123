// 시드 데이터 → 카드 덱.
//
// 카드는 두 종류다. 같은 SRS 엔진을 쓰지만 앞뒷면의 방향이 반대다.
//
//   expression : 영어 표현 → 뜻      (본인이 하이라이트한 모르는 표현)
//   sentence   : 한국어    → 영어    (한영 문장쌍으로 만드는 작문 연습)
//
// 카드를 자동으로 전량 넣지 않는다. 1,948문장을 한꺼번에 덱에 부으면
// 첫날 "복습 1,948개"가 떠서 사람이 도망간다. 표현은 본인이 직접
// 고른 것이라 전량 넣고, 문장은 사용자가 필요한 만큼만 꺼내 쓴다.

import { createCard } from './srs.js'

/** 하이라이트 색 → 화면 표시용 라벨. 본인이 쓴 색을 그대로 보여준다. */
export const COLOR_LABELS = {
  blue: '파랑',
  orange: '주황',
  yellow_bg: '노랑',
  red: '빨강',
  pink: '분홍',
}

export const KIND_LABELS = {
  word: '단어',
  phrase: '표현',
  sentence: '문장',
}

/**
 * 본인 하이라이트를 카드로. 전량 넣는다 — 직접 고른 것이라
 * 걸러낼 이유가 없다.
 *
 * 뜻(back)은 생성 데이터에서 채운다. 아직 없으면 null로 두고
 * 화면에서 "뜻 미생성"으로 표시한다 — 조용히 빈 카드를 내보내면
 * 복습 중에 막힌다.
 */
export function cardsFromExpressions(expressions, meanings = {}) {
  return expressions.map((e) => {
    const m = meanings[e.id] ?? meanings[e.text] ?? null
    return createCard({
      id: `card:${e.id}`,
      type: 'expression',
      front: e.text,
      back: m
        ? { meaningKo: m.meaningKo, definitionEn: m.definitionEn, nuance: m.nuance }
        : null,
      context: e.context,
      source: {
        work: 'Before Sunrise',
        chapter: e.chapter,
        chapterTitle: e.chapterTitle,
        speaker: e.speaker ?? null,
      },
      extra: {
        kind: e.kind,
        color: e.color,
        origin: e.origin, // 'learner-highlight' — 본인 표시임을 배지로 구분
        expressionId: e.id,
      },
    })
  })
}

/** 시트 어휘 메모(44개) + 채팅블록(10개)을 카드로. 이것도 본인 메모다. */
export function cardsFromVocabNotes(vocabNotes, chatVocab, sentenceById) {
  const fromSheet = vocabNotes.map((v, i) => {
    const s = v.sentenceId ? sentenceById.get(v.sentenceId) : null
    return createCard({
      id: `card:sheet-v${String(i + 1).padStart(3, '0')}`,
      type: 'expression',
      front: v.term,
      back: { meaningKo: v.gloss, definitionEn: null, nuance: '' },
      context: s?.en ?? null,
      source: { work: v.work === 'disenchantment' ? 'Disenchantment' : 'Before Sunset' },
      extra: {
        kind: v.term.trim().includes(' ') ? 'phrase' : 'word',
        color: null,
        origin: 'learner-note', // 시트에 직접 쓴 메모
        possibleTypo: v.possibleTypo ?? false,
      },
    })
  })

  const fromChat = chatVocab.map((v, i) =>
    createCard({
      id: `card:chat-v${String(i + 1).padStart(3, '0')}`,
      type: 'expression',
      front: v.term,
      back: { meaningKo: v.gloss, definitionEn: null, nuance: '' },
      context: v.example ?? null,
      source: { work: 'Disenchantment' },
      extra: {
        kind: v.term.trim().includes(' ') ? 'phrase' : 'word',
        color: null,
        origin: 'learner-note',
        synonyms: v.synonyms ?? [],
      },
    })
  )

  return [...fromSheet, ...fromChat]
}

/**
 * 문장 카드. 한글 → 영어 작문.
 *
 * 조각(fragment)은 뺀다. 자막이 중간에서 끊긴 "to be autobiographical?"로
 * 작문 연습을 시키면 정답이 성립하지 않는다. 26%가 조각이라 이 필터가
 * 없으면 4문항 중 1개가 불량이다.
 */
export function selectDrillSentences(sentences, { work, limit = 20, exclude = new Set() } = {}) {
  return sentences
    .filter(
      (s) =>
        s.selfContained &&
        !s.truncated &&
        !s.koSupersededByNext &&
        s.ko &&
        s.ko.trim() &&
        s.wordCount >= 4 &&
        (!work || s.work === work) &&
        !exclude.has(s.id)
    )
    .slice(0, limit)
}

export function cardFromSentence(sentence) {
  return createCard({
    id: `card:${sentence.id}`,
    type: 'sentence',
    front: sentence.koFluent || sentence.ko,
    back: { en: sentence.en },
    context: null,
    source: {
      work: sentence.work === 'disenchantment' ? 'Disenchantment' : 'Before Sunset',
      speaker: sentence.speaker ?? null,
    },
    extra: { wordCount: sentence.wordCount, sentenceId: sentence.id },
  })
}

/** 무작위 순서. 문장 연습에서 매번 같은 순서가 나오지 않게. */
export function shuffle(items) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
