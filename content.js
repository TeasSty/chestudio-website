/**
 * Контент неофициальной концепции. Исходные ссылки и порядок замены — в DESIGN.md.
 * Имена залов, площади и контакты не следует путать с демонстрационными образами.
 * Пути относительные: сайт должен открываться и из подпапки GitHub Pages.
 */
const base = 'https://studiogo.ru/studios/111';
const asset = (hall, frame) => `assets/${hall}-${frame}.webp`;
const photo = (hall, frame, alt, caption) => ({ src: asset(hall, frame), alt, caption });

export const halls = [
  {
    id: 'annett', name: 'Annett', area: 56,
    description: 'Светлая история о том, как дневной свет меняет комнату и портрет.',
    booking: base + '/28853',
    room: asset('annett','room'), shot: asset('annett','shot'),
    images: [
      photo('annett','room','Демонстрация: арочные окна, льняные шторы и деревянный стул в светлой комнате','Пространство / общий план'),
      photo('annett','shot','Демонстрация: женщина в оливковом платье у окна, справа стул и ветви в вазе','Кадр / портрет'),
      photo('annett','detail','Демонстрация: рука придерживает складку оливковой ткани на плече','Деталь / фактура'),
      photo('annett','alt','Демонстрация: решётчатые тени от арочных окон тянутся по светлому полу','Ракурс / продолжение')
    ]
  },
  {
    id: 'demi', name: 'Demi', area: 65,
    description: 'Театральная история о тёмном дереве, глубоких тенях и светлом силуэте.',
    booking: base + '/28854',
    room: asset('demi','room'), shot: asset('demi','shot'),
    images: [
      photo('demi','room','Демонстрация: резная софа, бордовая стена и высокий оконный проём','Пространство / общий план'),
      photo('demi','shot','Демонстрация: женщина в жемчужном платье стоит у окна в тёмно-красной комнате','Кадр / портрет'),
      photo('demi','detail','Демонстрация: крупный план светлой драпировки платья на бордовом фоне','Деталь / фактура'),
      photo('demi','alt','Демонстрация: солнечный свет от окна ложится на деревянный пол перед софой','Ракурс / продолжение')
    ]
  }
];

const look = (hall, number, name, description) => ({
  id: 'look-' + hall.id, hallId: hall.id, number, name, description,
  image: hall.shot, detail: hall.images[2].src,
  images: [hall.images[1], hall.images[2]],
  status: 'Демонстрационный образ'
});
export const dresses = [
  look(halls[0], '01', 'Мягкий силуэт', 'Оливковая ткань собрана на одном плече; длинный шлейф ложится в полосу света.'),
  look(halls[1], '02', 'Свет на тёмном', 'Блики на жемчужных складках повторяют вертикаль окна. Бордовая стена остаётся в тени.')
];

export const projects = [
  {
    id: 'winter-study', name: 'Зимний этюд', description: 'Идея серии о коротком зимнем дне: сначала свет в комнате, затем тот же свет на лице.',
    image: asset('annett','alt'), status: 'Идея съёмки · не анонс', dates: null, booking: null
  },
  {
    id: 'curtain-study', name: 'После занавеса', description: 'Идея камерной серии в тёплой полутьме: фактура портьеры, пауза, портрет.',
    image: asset('demi','alt'), status: 'Идея съёмки · не анонс', dates: null, booking: null
  }
];

export const rates = halls.map(hall => ({
  id: hall.id, name: hall.name, description: 'Актуальные условия аренды — в карточке зала на StudioGo.',
  price: null, booking: hall.booking
}));

export const contacts = {
  address: 'Тюмень, ул. Хабаровская, 37',
  phone: '+7 (906) 822-67-28', phoneHref: 'tel:+79068226728',
  vk: 'https://vk.ru/chestudiotmn', booking: base,
  map: 'https://yandex.ru/maps/?text=' + encodeURIComponent('Тюмень, ул. Хабаровская, 37')
};
