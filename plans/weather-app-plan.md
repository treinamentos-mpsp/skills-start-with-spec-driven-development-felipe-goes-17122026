# Plano Técnico: Weather App

## Baseline

Este plano implementa a versão 1.1 da spec. Mudanças futuras devem atualizar
este documento por análise de impacto antes de alterar tasks ou código.

## Arquitetura

```mermaid
flowchart LR
    App --> SearchBar
    App --> useWeather
    useWeather --> WeatherService
    WeatherService --> GeocodingAPI[Open-Meteo Geocoding]
    WeatherService --> ForecastAPI[Open-Meteo Forecast]
    App --> WeatherCard
    WeatherCard --> TemperatureLib
    WeatherCard --> WmoLib
```

## Modelo de dados

- `Location`: identidade, nome, coordenadas, país e região opcional.
- `WeatherData.location`: localização selecionada.
- `WeatherData.current`: temperatura, sensação, código WMO, vento e umidade.
- `WeatherData.daily`: datas, máximas, mínimas e códigos WMO da previsão.
- `AsyncState<T>`: estados `idle`, `loading`, `success` e `error`.

O modelo da baseline não contém dados diários.

## Integrações

| Operação | Endpoint | Parâmetros relevantes |
|---|---|---|
| Buscar cidades | `geocoding-api.open-meteo.com/v1/search` | `name`, `count=5`, `language=pt`, `format=json` |
| Consultar clima | `api.open-meteo.com/v1/forecast` | `latitude`, `longitude`, `current`, `timezone=auto` |

## Decisões

| Decisão | Escolha | Motivo |
|---|---|---|
| Estado assíncrono | Hook local com union type | O fluxo é pequeno e não exige store global |
| Acesso externo | Serviço isolado | Mantém fetch e parâmetros fora da UI |
| Condições | Funções puras WMO | Facilita teste e fallback |
| E2E | Rotas interceptadas | Elimina dependência da rede real |

## Estratégia de testes

| Critérios | Nível | Evidência |
|---|---|---|
| CA1.1–CA1.4 | Serviço, hook, componente e E2E | `src/services/weather.test.ts`, `src/hooks/useWeather.test.ts`, `src/components/SearchBar.test.tsx`, `e2e/search.spec.ts` |
| CA2.1–CA2.6 | Serviço, hook, componente e E2E | `src/services/weather.test.ts`, `src/hooks/useWeather.test.ts`, `src/components/WeatherCard.test.tsx`, `e2e/search.spec.ts` |
| CA3.1–CA3.4 | Unitário | `src/lib/temperature.test.ts` |
| CA4.1–CA4.3 | Unitário e componente | `src/lib/wmo.test.ts`, `src/components/WeatherCard.test.tsx` |

## Regra de replanejamento

Validação vermelha produz feedback para o planning agent. O agente atualiza
primeiro este plano e coordena os deltas derivados antes de nova implementação.

## Delta F5: previsão diária de 7 dias

### Análise de impacto

| Superfície | Impacto mínimo |
|---|---|
| `WeatherData` | Acrescentar `daily` com arrays de data, máxima, mínima e código WMO |
| Open-Meteo Forecast | Solicitar `daily=temperature_2m_max,temperature_2m_min,weather_code`, `timezone=auto` e `forecast_days=7` |
| `WeatherCard` | Preservar a região de clima atual e acrescentar uma região acessível com sete entradas diárias |
| Testes | Usar fixtures com valores distintos e provar serviço, componente e jornada E2E |

Os arrays de `daily` são relacionados pelo mesmo índice: `time[i]`,
`temperature_2m_max[i]`, `temperature_2m_min[i]` e `weather_code[i]`
representam o mesmo dia.

### Decisões do delta

| Decisão | Escolha | Alternativa descartada | Motivo |
|---|---|---|---|
| Modelo Diário | Estender `WeatherData` com os arrays retornados pela API | Criar uma segunda árvore de estado | Mantém clima atual e previsão na mesma resposta |
| Período | `forecast_days=7` | Cortar um retorno maior na UI | O contrato é aplicado na fronteira externa |
| Campos | Solicitar apenas máxima, mínima e `weather_code` | Solicitar todos os campos diários | Evita dados sem requisito |
| Apresentação | Estender `WeatherCard` | Criar outro fluxo de seleção | Preserva a jornada existente |

### Estratégia de testes do delta

| Critério | Serviço | Componente | E2E |
|---|---|---|---|
| CA5.1 | Prova `forecast_days=7` e sete datas retornadas | Prova exatamente sete entradas | Prova sete entradas após busca e seleção |
| CA5.2 | Prova os arrays `temperature_2m_max` e `temperature_2m_min` | Prova máxima e mínima associadas a cada dia | Prova máxima e mínima na jornada |
| CA5.3 | Prova o array `weather_code` | Prova descrição e representação WMO por dia | Prova a condição na jornada |

A cobertura de F2 permanece nos testes existentes de serviço, componente e
E2E para detectar regressão do clima atual.

## Iteração por feedback

### Feedback da validação completa

- **Comando e sintoma:** `pnpm lint` falhou no formatter de
  `src/components/WeatherCard.tsx`: o JSX precisa de quebras de linha diferentes
  no título da cidade e na chamada de `getWmoDescription`.
- **Hipótese:** não há falha de comportamento ou contrato; o sintoma está
  limitado ao formato exigido pelo Biome.
- **Decisão mínima:** aplicar apenas a formatação gerada pelo formatter, sem
  alterar spec, tasks, contrato diário ou lógica de apresentação.
- **Artefatos derivados:** nenhum artefato além do próprio
  `src/components/WeatherCard.tsx` precisa mudar nesta correção.
- **Revalidação esperada:** repetir lint, build, Vitest e Playwright até todos
  ficarem verdes.

### Feedback do workflow Step 9

- **Sintoma:** a execução `50140150323` terminou em `startup_failure` sem
  iniciar jobs; as validações locais passaram.
- **Hipótese:** o workflow chamador limita `contents` a leitura, enquanto o
  workflow reutilizável de conclusão declara `contents: write`.
- **Decisão:** com autorização, conceder `contents: write` apenas ao job que
  chama o workflow reutilizável e manter `issues: write`. A execução confirmará
  ou refutará a hipótese. O workflow pode atualizar o README da branch padrão e
  encerrar a issue do exercício.
- **Artefatos derivados:** workflow do Step 9 e registro de feedback; a spec e
  as tasks de produto não mudam.
- **Revalidação esperada:** executar novamente o Step 9 e verificar sua conclusão
  e os checks do PR.