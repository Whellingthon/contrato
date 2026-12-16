document.addEventListener('DOMContentLoaded', () => {
  // 1. Vínculos diretos de texto
  const vinculos = [
    { input: 'in-casal', outputs: ['out-casal'] },
    { input: 'in-nome', outputs: ['out-nome', 'out-nome-assinatura'] },
    { input: 'in-rg', outputs: ['out-rg'] },
    { input: 'in-cpf', outputs: ['out-cpf'] },
    { input: 'in-endereco', outputs: ['out-endereco'] },
    { input: 'in-numero', outputs: ['out-numero'] },
    { input: 'in-cep', outputs: ['out-cep'] },
    { input: 'in-bairro', outputs: ['out-bairro'] },
    { input: 'in-estado', outputs: ['out-estado'] },
    { input: 'in-tipo-assessoria', outputs: ['out-tipo-assessoria'] },
    { input: 'in-data-evento', outputs: ['out-data-evento'] },
    { input: 'in-hora-evento', outputs: ['out-hora-evento'] },
    { input: 'in-local-cerimonia', outputs: ['out-local-cerimonia'] },
    { input: 'in-local-recepcao', outputs: ['out-local-recepcao'] },
    { input: 'in-cidade-evento', outputs: ['out-cidade-evento'] },
    { input: 'in-data-assinatura', outputs: ['out-data-assinatura'] }
  ];

  vinculos.forEach(({ input, outputs }) => {
    const elInput = document.getElementById(input);
    if (!elInput) return;
    elInput.addEventListener('input', () => {
      outputs.forEach(outId => {
        const elOut = document.getElementById(outId);
        if (elOut) elOut.textContent = elInput.value;
      });
    });
  });

  // 2. Máscaras automáticas (CPF, CEP, Data e Moeda)
  const aplicarMascara = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      el.value = fn(el.value);
      el.dispatchEvent(new Event('change'));
    });
  };

  aplicarMascara('in-cpf', v => v.replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2'));

  aplicarMascara('in-cep', v => v.replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,3})$/, '$1-$2'));

  aplicarMascara('in-data-evento', v => v.replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2})(\d)/, '$1/$2'));

  const mascaraMoeda = v => {
    let num = v.replace(/\D/g, '');
    if (!num) return '0,00';
    num = (parseInt(num, 10) / 100).toFixed(2) + '';
    num = num.replace('.', ',');
    num = num.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
    return num;
  };

  ['in-valor-total', 'in-sinal', 'in-entrada2'].forEach(id => aplicarMascara(id, mascaraMoeda));

  // 3. Conversão automática de Convidados para extenso
  const inConvidados = document.getElementById('in-convidados');
  inConvidados.addEventListener('input', () => {
    const qtd = parseInt(inConvidados.value, 10) || 0;
    document.getElementById('out-convidados').textContent = qtd;
    document.getElementById('out-convidados-ext').textContent = Extenso.numeroInteiro(qtd);
  });

  // 4. Conversão automática do Valor Total para extenso
  const inValorTotal = document.getElementById('in-valor-total');
  const atualizarValorTotal = () => {
    const valFloat = Extenso.parseMoeda(inValorTotal.value);
    document.getElementById('out-valor-total').textContent = inValorTotal.value;
    document.getElementById('out-valor-ext').textContent = Extenso.moeda(valFloat);
  };
  inValorTotal.addEventListener('input', atualizarValorTotal);

  // 5. Cálculo automático das parcelas da Cláusula 6ª
  const inParcelas = document.getElementById('in-parcelas');
  const outParcelas = document.getElementById('out-parcelas');

  const renderizarParcelas = () => {
    const linhas = inParcelas.value
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);
    outParcelas.innerHTML = linhas.map(l => `<li>${l}</li>`).join('');
  };

  inParcelas.addEventListener('input', renderizarParcelas);

  document.getElementById('btn-recalcular-parcelas').addEventListener('click', () => {
    const total = Extenso.parseMoeda(document.getElementById('in-valor-total').value);
    const sinal = Extenso.parseMoeda(document.getElementById('in-sinal').value);
    const entrada2 = Extenso.parseMoeda(document.getElementById('in-entrada2').value);
    const dataEnt2 = document.getElementById('in-data-entrada2').value || '05/01';

    const somaEntrada = sinal + entrada2;
    const restante = Math.max(0, total - somaEntrada);

    let texto = `R$ ${Extenso.formatarMoeda(sinal)} (${Extenso.moeda(sinal)}), na assinatura do contrato;\n`;
    if (entrada2 > 0) {
      texto += `R$ ${Extenso.formatarMoeda(entrada2)} (${Extenso.moeda(entrada2)}), até ${dataEnt2}, completando o valor de entrada de R$ ${Extenso.formatarMoeda(somaEntrada)} (${Extenso.moeda(somaEntrada)});\n`;
    }
    texto += `R$ ${Extenso.formatarMoeda(restante)} (${Extenso.moeda(restante)}) restantes, a serem pagos até 15 (quinze) dias antes da realização do evento.`;

    inParcelas.value = texto;
    renderizarParcelas();
  });

  // 6. Gerar PDF
  document.getElementById('btn-gerar-pdf').addEventListener('click', () => {
    const nomeCliente = document.getElementById('in-nome').value.trim() || 'Cliente';
    const tituloOriginal = document.title;
    document.title = `CONTRATO de casamento - ${nomeCliente}`;
    window.print();
    document.title = tituloOriginal;
  });
});
