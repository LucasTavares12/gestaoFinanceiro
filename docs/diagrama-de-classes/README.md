# Diagrama de Classes

Diagrama UML do sistema (`server/src` e `client/src`), com as classes, classes abstratas, interfaces e enumerações, seus atributos e métodos e os relacionamentos entre elas.

> O diagrama será gerado quando as entidades do domínio (`Venda`, `FormaDePagamento`, `FechamentoDoCaixa`...) estiverem implementadas. Ele ficará nesta pasta em dois formatos:
>
> - **`00-diagrama-de-classes-completo.png`**: imagem pronta para abrir, enviar ou colar em documentos.
> - **`00-diagrama-de-classes-completo.svg`**: imagem vetorial, para dar zoom sem perder qualidade.

## Notação

| Símbolo | Significado |
|---|---|
| Linha cheia + triângulo vazado | Herança (`extends`) |
| Linha tracejada + triângulo vazado | Realização (`implements`) |
| Losango cheio na origem | Composição (a classe cria e guarda a instância, ex.: `new VendaRepository()`) |
| Linha cheia + seta | Associação (atributo do tipo da outra classe), com nome do papel e multiplicidade (`1`, `0..1`, `0..*`) |
| Linha tracejada cinza + seta | Dependência (usa a classe em parâmetros, retornos ou dentro dos métodos) |
| `+` / `-` / `#` | Público / privado / protegido |
| Sublinhado | Membro estático |
| Itálico | Classe ou método abstrato |
| `{readOnly}` | Atributo `readonly` |

Componentes React (páginas e componentes `.tsx`) e hooks são funções, não classes, por isso não aparecem no diagrama.
