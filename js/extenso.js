const Extenso = (() => {
  const unidades = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
  const especiais = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const dezenas = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const centenas = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

  function converterGrupo(n) {
    if (n === 0) return '';
    if (n === 100) return 'cem';

    let partes = [];
    const c = Math.floor(n / 100);
    const resto = n % 100;
    const d = Math.floor(resto / 10);
    const u = resto % 10;

    if (c > 0) partes.push(centenas[c]);

    if (resto >= 10 && resto <= 19) {
      partes.push(especiais[resto - 10]);
    } else {
      if (d > 0) partes.push(dezenas[d]);
      if (u > 0) partes.push(unidades[u]);
    }

    return partes.join(' e ');
  }

  function numeroInteiro(num) {
    num = parseInt(num, 10);
    if (isNaN(num) || num === 0) return 'zero';

    const milhares = Math.floor(num / 1000);
    const resto = num % 1000;
    let resultado = [];

    if (milhares > 0) {
      if (milhares === 1) {
        resultado.push('mil');
      } else {
        resultado.push(`${converterGrupo(milhares)} mil`);
      }
    }

    if (resto > 0) {
      resultado.push(converterGrupo(resto));
    }

    if (resultado.length === 2 && (resto < 100 || resto % 100 === 0)) {
      return resultado.join(' e ');
    }
    return resultado.join(' ');
  }

  function moeda(valorFloat) {
    if (isNaN(valorFloat) || valorFloat <= 0) return 'zero reais';

    const inteiro = Math.floor(valorFloat);
    const centavos = Math.round((valorFloat - inteiro) * 100);
    let partes = [];

    if (inteiro > 0) {
      const textoInteiro = numeroInteiro(inteiro);
      partes.push(`${textoInteiro} ${inteiro === 1 ? 'real' : 'reais'}`);
    }

    if (centavos > 0) {
      const textoCentavos = numeroInteiro(centavos);
      partes.push(`${textoCentavos} ${centavos === 1 ? 'centavo' : 'centavos'}`);
    }

    return partes.join(' e ');
  }

  function parseMoeda(str) {
    if (!str) return 0;
    const limpo = str.replace(/[^\d,]/g, '').replace(',', '.');
    return parseFloat(limpo) || 0;
  }

  function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return { numeroInteiro, moeda, parseMoeda, formatarMoeda };
})();
