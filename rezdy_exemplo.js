// SÓ NA PRÉVIA DO GITHUB: horários FICTÍCIOS para testar a aprovação (nenhum dado real do Rezdy)
window.REZDY_EXEMPLO = [
  ['08:15', 'DOORS_ON_30', 'REGULAR', 4, 6], ['09:15', 'DOORS_OFF_30', 'REGULAR', 5, 6], ['10:15', 'DOORS_OFF_30', 'REGULAR', 0, 6],
  ['11:15', 'DOORS_OFF_45', 'REGULAR', 3, 6], ['13:15', 'DOORS_OFF_30', 'REGULAR', 0, 3], ['14:15', 'DOORS_OFF_30', 'PRIVADO', 2, null],
  ['16:15', 'DOORS_OFF_30', 'REGULAR', 6, 6], ['17:15', 'DOORS_OFF_30', 'REGULAR', 4, 6], ['17:45', 'DOORS_OFF_30', 'REGULAR', 3, 6]
].map(([hora, produto, tipo, pax, vagas]) => ({ chave: hora + '|' + produto + '|' + tipo, hora, produto, tipo, pax, vagas, nome: { DOORS_OFF_30: 'Doors Off 30 min', DOORS_OFF_45: 'Doors Off 45 min', DOORS_ON_30: 'Doors On 30 min' }[produto] }));
