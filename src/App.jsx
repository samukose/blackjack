import { useState, useEffect } from "react";

const NAIPES = ["♠", "♥", "♦", "♣"];
const VALORES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function criarBaralho() {
  const baralho = [];
  for (const naipe of NAIPES) {
    for (const valor of VALORES) {
      baralho.push({ valor, naipe });
    }
  }
  for (let i = baralho.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
  }
  return baralho;
}

function valorDaCarta(valor) {
  if (valor === "A") return 11;
  if (["J", "Q", "K"].includes(valor)) return 10;
  return Number(valor);
}

function somaDaMao(mao) {
  let total = mao.reduce((soma, carta) => soma + valorDaCarta(carta.valor), 0);
  let ases = mao.filter((carta) => carta.valor === "A").length;
  while (total > 21 && ases > 0) {
    total -= 10;
    ases--;
  }
  return total;
}

function distribuirInicial() {
  const baralho = criarBaralho();
  return {
    baralho: baralho.slice(4),
    jogador: [baralho[0], baralho[2]],
    bot: [baralho[1], baralho[3]],
  };
}

const estilos = {
  pagina: {
    minHeight: "100vh",
    background: "#0f0f12",
    color: "#e5e5e5",
    fontFamily: "monospace",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "32px 16px",
    gap: "24px",
  },
  titulo: { margin: 0, fontSize: "28px", letterSpacing: "4px" },
  placar: {
    display: "flex",
    gap: "24px",
    border: "1px solid #333",
    borderRadius: "8px",
    padding: "10px 20px",
    background: "#17171c",
    fontSize: "15px",
  },
  area: {
    width: "100%",
    maxWidth: "520px",
    border: "1px solid #333",
    borderRadius: "8px",
    padding: "16px",
    background: "#17171c",
  },
  cabecalhoArea: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "12px",
    fontSize: "16px",
  },
  cartas: { display: "flex", gap: "8px", flexWrap: "wrap", minHeight: "76px" },
  carta: {
    width: "52px",
    height: "72px",
    border: "1px solid #888",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    background: "#1f1f26",
  },
  cartaVermelha: { color: "#ff6b6b" },
  cartaOculta: { color: "#555", background: "#121216", borderStyle: "dashed" },
  botoes: { display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" },
  botao: {
    padding: "10px 18px",
    background: "#1f1f26",
    color: "#e5e5e5",
    border: "1px solid #666",
    borderRadius: "6px",
    fontFamily: "monospace",
    fontSize: "15px",
    cursor: "pointer",
  },
  botaoDesativado: { opacity: 0.4, cursor: "not-allowed" },
  mensagem: { fontSize: "20px", fontWeight: "bold", minHeight: "28px", textAlign: "center" },
};

function Carta({ carta, oculta }) {
  if (oculta) {
    return <div style={{ ...estilos.carta, ...estilos.cartaOculta }}>?</div>;
  }
  const vermelha = carta.naipe === "♥" || carta.naipe === "♦";
  return (
    <div style={{ ...estilos.carta, ...(vermelha ? estilos.cartaVermelha : {}) }}>
      {carta.valor}
      {carta.naipe}
    </div>
  );
}

function BotaoAcao({ aoClicar, desativado, children }) {
  return (
    <button
      onClick={aoClicar}
      disabled={desativado}
      style={{ ...estilos.botao, ...(desativado ? estilos.botaoDesativado : {}) }}
    >
      {children}
    </button>
  );
}

export default function App() {
  const [partida, setPartida] = useState(distribuirInicial);
  const [fase, setFase] = useState("jogador");
  const [mensagem, setMensagem] = useState("");
  const [placar, setPlacar] = useState({ jogador: 0, bot: 0, empates: 0 });

  const { baralho, jogador, bot } = partida;
  const totalJogador = somaDaMao(jogador);
  const totalBot = somaDaMao(bot);
  const revelada = fase !== "jogador";

  const finalizarRodada = (vencedor, texto) => {
    setFase("fim");
    setMensagem(texto);
    setPlacar((p) => ({ ...p, [vencedor]: p[vencedor] + 1 }));
  };

  useEffect(() => {
    if (fase !== "jogador") return;
    if (totalJogador > 21) {
      finalizarRodada("bot", "Você estourou! O Bot venceu.");
    } else if (totalJogador === 21) {
      setFase("bot");
    }
  }, [fase, totalJogador]);

  useEffect(() => {
    if (fase !== "bot") return;
    if (totalBot < 17) {
      const temporizador = setTimeout(() => {
        setPartida((p) => ({
          ...p,
          baralho: p.baralho.slice(1),
          bot: [...p.bot, p.baralho[0]],
        }));
      }, 700);
      return () => clearTimeout(temporizador);
    }
    if (totalBot > 21) finalizarRodada("jogador", "O Bot estourou! Você venceu!");
    else if (totalBot > totalJogador) finalizarRodada("bot", "O Bot venceu.");
    else if (totalBot < totalJogador) finalizarRodada("jogador", "Você venceu!");
    else finalizarRodada("empates", "Empate!");
  }, [fase, totalBot, totalJogador]);

  useEffect(() => {
    if (fase !== "fim") return;
    const temporizador = setTimeout(novaRodada, 3000);
    return () => clearTimeout(temporizador);
  }, [fase]);

  const comprarCarta = () => {
    setPartida((p) => ({
      ...p,
      baralho: p.baralho.slice(1),
      jogador: [...p.jogador, p.baralho[0]],
    }));
  };

  const parar = () => setFase("bot");

  const novaRodada = () => {
    setPartida(distribuirInicial());
    setFase("jogador");
    setMensagem("");
  };

  const reiniciarPlacar = () => {
    setPlacar({ jogador: 0, bot: 0, empates: 0 });
    novaRodada();
  }

  return (
    <div style={estilos.pagina}>
      <h1 style={estilos.titulo}>BLACKJACK 21</h1>

      <div style={estilos.placar}>
        <span>Jogador: {placar.jogador}</span>
        <span>Empates: {placar.empates}</span>
        <span>Bot: {placar.bot}</span>
      </div>

      <div style={estilos.area}>
        <div style={estilos.cabecalhoArea}>
          <span>Bot (Dealer)</span>
          <span>Pontos: {revelada ? totalBot : valorDaCarta(bot[0].valor)}</span>
        </div>
        <div style={estilos.cartas}>
          {bot.map((carta, i) => (
            <Carta key={i} carta={carta} oculta={!revelada && i === 1} />
          ))}
        </div>
      </div>

      <div style={estilos.mensagem}>{mensagem}</div>

      <div style={estilos.area}>
        <div style={estilos.cabecalhoArea}>
          <span>Jogador</span>
          <span>Pontos: {totalJogador}</span>
        </div>
        <div style={estilos.cartas}>
          {jogador.map((carta, i) => (
            <Carta key={i} carta={carta} />
          ))}
        </div>
      </div>

      <div style={estilos.botoes}>
        <BotaoAcao aoClicar={comprarCarta} desativado={fase !== "jogador"}>
          Comprar Carta
        </BotaoAcao>
        <BotaoAcao aoClicar={parar} desativado={fase !== "jogador"}>
          Parar
        </BotaoAcao>
        <BotaoAcao aoClicar={novaRodada}>Nova Rodada</BotaoAcao>
        <BotaoAcao aoClicar={reiniciarPlacar}>Reiniciar Placar</BotaoAcao>
      </div>
    </div>
  );
}
