# nsangu-sandbox

Guia de integração da API de SMS da Nsangu para a conta de testes da Saúde+.

Página estática, sem build: abrir `index.html` ou servir a pasta em qualquer servidor estático.

| Ficheiro | Conteúdo |
|---|---|
| `index.html` | O guia |
| `guia.css` | Estilos, com tema claro e escuro |
| `theme.js` | Aplica o tema antes de a página aparecer |
| `guia.js` | Realce de código, separadores, copiar, índice, calculadora de segmentos, tema |
| `fonts/` | Poppins (400–700), servida localmente |

Sem CSS nem JS embutidos no HTML, e sem pedidos a outros domínios: compatível com uma CSP restrita (`'self'`).

A API key **não** está nesta documentação: é entregue à Saúde+ por um canal privado.
