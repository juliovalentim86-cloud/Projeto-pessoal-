let unidadeAtual = 'carrinho45';
let textoWhatsApp = '';

function atualizarCampos() {
    const servico = document.getElementById('servico').value;
    const container = document.getElementById('campos-medida');
    document.getElementById('box-resultado').style.display = 'none';

    if (servico === 'viga' || servico === 'calcada') {
        container.innerHTML = `
            <div>
                <label>Largura (m)</label>
                <input type="number" id="m1" step="0.01" placeholder="Ex: 0.15">
            </div>
            <div>
                <label>Altura/Espessura (m)</label>
                <input type="number" id="m2" step="0.01" placeholder="Ex: 0.30">
            </div>
            <div style="grid-column: span 2;">
                <label>Comprimento Total (m)</label>
                <input type="number" id="m3" step="0.01" placeholder="Ex: 10">
            </div>
        `;
    } else {
        container.innerHTML = `
            <div>
                <label>Largura (m)</label>
                <input type="number" id="m1" step="0.01" placeholder="Ex: 4.0">
            </div>
            <div>
                <label>Comprimento / Altura (m)</label>
                <input type="number" id="m2" step="0.01" placeholder="Ex: 5.0">
            </div>
        `;
    }
}

function selecionarUnidade(unidade, elemento) {
    unidadeAtual = unidade;
    document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
    elemento.classList.add('active');
    if (document.getElementById('box-resultado').style.display === 'block') {
        calcular();
    }
}

function converterVolume(litros) {
    let divisor = 45;
    let nome = 'carrinhos (45L)';
    if (unidadeAtual === 'carrinho60') {
        divisor = 60;
        nome = 'carrinhos fundos (60L)';
    } else if (unidadeAtual === 'lata18') {
        divisor = 18;
        nome = 'latas (18L)';
    }
    const qtd = Math.ceil(litros / divisor);
    return `${qtd} ${nome}`;
}

function calcular() {
    const servico = document.getElementById('servico').value;
    const nomeServico = document.getElementById('servico').options[document.getElementById('servico').selectedIndex].text;
    const m1 = parseFloat(document.getElementById('m1').value);
    const m2 = parseFloat(document.getElementById('m2').value);
    const m3 = document.getElementById('m3') ? parseFloat(document.getElementById('m3').value) : 1;

    if (!m1 || !m2 || (document.getElementById('m3') && !m3)) {
        alert("Por favor, preencha todas as medidas em metros!");
        return;
    }

    let itens = [];
    let dica = "";

    if (servico === 'viga' || servico === 'calcada' || servico === 'laje_h8' || servico === 'laje_h12') {
        let volumeM3 = 0;
        if (servico === 'viga' || servico === 'calcada') volumeM3 = m1 * m2 * m3;
        if (servico === 'laje_h8') volumeM3 = (m1 * m2) * 0.065;
        if (servico === 'laje_h12') volumeM3 = (m1 * m2) * 0.085;

        if (servico === 'calcada') {
            // Traço 1 : 3 : 4 (Para cada 1 saco de cimento = 6 latas areia + 8 latas brita)
            const sacosCimento = Math.ceil(volumeM3 * 6);
            const litrosAreia = volumeM3 * 648;
            const litrosBrita = volumeM3 * 864;
            itens.push({ nome: "Cimento (50kg)", qtd: `${sacosCimento} sacos` });
            itens.push({ nome: "Areia Média", qtd: converterVolume(litrosAreia) });
            itens.push({ nome: "Brita 1", qtd: converterVolume(litrosBrita) });
            dica = `💡 <b>Proporção exata na betoneira (Traço 1:3:4):</b><br>Para evitar erro de resistência, meça na <b>lata de 18L</b>: para cada <b>1 saco de cimento (50kg)</b>, coloque <b>6 latas de areia</b>, <b>8 latas de brita</b> e cerca de <b>25 a 28 litros de água</b>.`;
        } else {
            // Traço 1 : 2 : 3 (Para cada 1 saco de cimento = 4 latas areia + 6 latas brita)
            const sacosCimento = Math.ceil(volumeM3 * 7.5);
            const litrosAreia = volumeM3 * 540;
            const litrosBrita = volumeM3 * 810;
            itens.push({ nome: "Cimento (50kg)", qtd: `${sacosCimento} sacos` });
            itens.push({ nome: "Areia Média", qtd: converterVolume(litrosAreia) });
            itens.push({ nome: "Brita 1", qtd: converterVolume(litrosBrita) });
            dica = `💡 <b>Proporção exata na betoneira (Traço 1:2:3):</b><br>Para garantir a resistência do concreto e não errar a medida no carrinho, use a <b>lata de 18L</b> na hora de bater: para cada <b>1 saco de cimento (50kg)</b>, coloque <b>4 latas de areia</b>, <b>6 latas de brita</b> e cerca de <b>22 a 25 litros de água</b> (não coloque água em excesso para não enfraquecer o concreto).<br><br>⚠️ <i>Confirme sempre o FCK exigido no projeto estrutural.</i>`;
        }
    } else {
        const area = m1 * m2;

        if (servico === 'contrapiso') {
            itens.push({ nome: "Cimento (50kg)", qtd: `${Math.ceil(area * 0.18)} sacos` });
            itens.push({ nome: "Areia Média", qtd: converterVolume(area * 20.25) });
            dica = "💡 <b>Preparo (Traço 1:4 na lata):</b> Para cada <b>1 saco de cimento</b>, use <b>8 latas (18L) de areia</b>. Massa estilo farofa (pouca água) para dar nível.";
        } else if (servico === 'reboco') {
            itens.push({ nome: "Cimento (50kg)", qtd: `${Math.ceil(area * 0.07)} sacos` });
            itens.push({ nome: "Cal Hidratada (20kg)", qtd: `${Math.ceil(area * 0.14)} sacos` });
            itens.push({ nome: "Areia Fina/Média", qtd: converterVolume(area * 20.25) });
            dica = "💡 <b>Preparo (Traço 1:2:8 na lata):</b> Para cada <b>1 saco de cimento</b>, use <b>2 sacos de cal (20kg)</b> e <b>16 latas (18L) de areia</b>.";
        } else if (servico === 'chapisco') {
            itens.push({ nome: "Cimento (50kg)", qtd: `${Math.ceil(area * 0.045)} sacos` });
            itens.push({ nome: "Areia Grossa", qtd: converterVolume(area * 5) });
            dica = "💡 <b>Preparo (Traço 1:3 na lata):</b> Para cada <b>1 saco de cimento</b>, use <b>6 latas (18L) de areia grossa</b> lavada.";
        } else if (servico === 'tijolo_baiano') {
            itens.push({ nome: "Tijolo 8 Furos", qtd: `${Math.ceil(area * 27)} unidades` });
            itens.push({ nome: "Cimento (50kg)", qtd: `${Math.ceil(area * 0.04)} sacos` });
            itens.push({ nome: "Areia Média", qtd: converterVolume(area * 15.75) });
            dica = "💡 <b>Dica:</b> Já inclui 10% de margem para quebras. Alvenaria de vedação não deve suportar peso de laje sem pilares e vigas.";
        } else if (servico === 'bloco_concreto') {
            itens.push({ nome: "Bloco de Concreto", qtd: `${Math.ceil(area * 13.5)} unidades` });
            itens.push({ nome: "Cimento (50kg)", qtd: `${Math.ceil(area * 0.05)} sacos` });
            itens.push({ nome: "Areia Média", qtd: converterVolume(area * 18) });
            dica = "💡 <b>Dica:</b> Não molhe o bloco de concreto antes de assentar para evitar trincas de retração.";
        } else if (servico === 'ceramica') {
            itens.push({ nome: "Piso / Revestimento", qtd: `${(area * 1.10).toFixed(1)} m²` });
            itens.push({ nome: "Argamassa Colante (20kg)", qtd: `${Math.ceil(area / 4)} sacos` });
            itens.push({ nome: "Rejunte", qtd: `${Math.ceil(area * 0.4)} kg` });
            dica = "💡 <b>Atenção:</b> Use argamassa AC-II ou AC-III para áreas externas ou porcelanatos. Peças maiores que 60x60cm exigem dupla colagem.";
        }
    }

    const listaHtml = itens.map(item => `<div class="item-res"><span>${item.nome}</span><span class="valor-destaque">${item.qtd}</span></div>`).join('');

    document.getElementById('lista-materiais').innerHTML = listaHtml;
    document.getElementById('dica-traco').innerHTML = dica;
    document.getElementById('box-resultado').style.display = 'block';

    textoWhatsApp = `*Lista de Materiais - ${nomeServico}*\n\n` +
        itens.map(i => `▪️ ${i.nome}: *${i.qtd}*`).join('\n') +
        `\n\n_Estimativa com 10% de margem. Para estruturas (laje, viga, pilar), siga o projeto do engenheiro responsável._`;
}

function enviarWhatsApp() {
    const url = `https://wa.me/?text=${encodeURIComponent(textoWhatsApp)}`;
    window.open(url, '_blank');
}

atualizarCampos();