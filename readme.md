7. Ejercicio: EpiTrack Plataforma de Visualización de Datos COVID-19 (Histórico)

Descripción del Proyecto: EpiTrack es un dashboard epidemiológico de alto rendimiento. No es un simple visor de datos; es un centro de análisis personalizado. Un usuario (analista) debe autenticarse (contra ReqRes.in) para acceder a su panel de control.

Una vez autenticado, el usuario gestiona una "lista de seguimiento" (Watchlist) de países. La aplicación cobra vida con cuatro tareas de Web Worker que manejan toda la carga pesada:

Carga Estática: Un worker carga todos los datos fijos (listas de países, datos globales).
Feed en Vivo (Observer): Un worker corre un feed perpetuo, actualizando los datos en vivo (casos, muertes) de todos los países cada pocos minutos.
Procesador Histórico: Un worker dedicado a cargar y procesar grandes datasets históricos (ej. 365 días) para los gráficos, sin congelar la UI.
Motor de Análisis (Strategy): Un worker que, bajo demanda, ejecuta análisis estadísticos complejos (ej. "Tasa de Mortalidad" vs. "Promedio Móvil de 7 días") sobre los datos históricos.
El estado global (autenticación, watchlist, datos en vivo, datos estáticos) se maneja con Redux Toolkit. Toda la lógica asíncrona es orquestada por un Facade que gestiona los workers y un Singleton que gestiona las peticiones fetch, ambos despachando acciones síncronas a los slices de Redux.

Componentes y Tecnologías

HTML5: Semántica, <aside> (para watchlist), <main>, <template>, <canvas> (para Chart.js).
CSS3: Flexbox y Grid, Variables CSS, animaciones de carga.
JavaScript (ES Modules): Patrón Módulo nativo.
Redux Toolkit (RTK): Obligatorio (configureStore, createSlice).
Chart.js: Librería para renderizar los gráficos procesados por los workers.
Web Workers: 4 tareas en segundo plano.
APIs y Endpoints (Enfoque Híbrido)

Usaremos dos APIs para cumplir todos los requisitos:

ReqRes.in (Para Usuarios y Autenticación):
POST /auth/login: Para authSlice (Autenticación).
GET /users/{id}: Para cargar datos del perfil del analista.
GET /users/{id}/posts: (Promesa anidada) Simula la watchlist (lista de seguimiento) guardada por el usuario.
disease.sh (Para Datos Epidemiológicos - Gratis):
GET /v3/covid-19/all: (Worker 1) Carga datos globales (casos totales, muertes).
GET /v3/covid-19/countries: (Worker 1 y 2) Carga la lista de todos los países y sus datos en vivo.
GET /v3/covid-19/historical/{country}?lastdays=365: (Worker 3) Carga el historial de 1 año para un país (un JSON pesado).
Arquitectura (Plan de Archivos)

/epitack

cindex.html
styles/
store/
services/
workers/
patterns/
ui/
main.js (Punto de entrada, Observador de Redux)
 

Gestión de Estado (5 Slices de Redux)

authSlice.js (Obligatorio):
Estado: { user: null, token: null, status: ' inactivo' | 'succeeded' }
Propósito: Almacena el estado de autenticación. Sus reducers (ej. setLoginSuccess, setLogout) son 100% síncronos y son llamados por el apiService después de que la promesa fetch se resuelve.
watchlistSlice.js:
Estado: { countries: [] } (ej. ['USA', 'Italy', 'Brazil'])
Propósito: Almacena la lista de países que el usuario sigue, cargada desde su perfil (/users/{id}/posts).
globalDataSlice.js:
Estado: { globalStats: {}, allCountriesList: [] }
Propósito: Almacena los datos globales (/all) y la lista de todos los países (/countries) cargados por el Worker 1.
liveDataSlice.js:
Estado: { countriesData: {} } (ej. { 'USA': { cases: ..., deaths: ... }, 'Italy': {...} })
Propósito: Almacena los datos en vivo de todos los países. Es actualizado constantemente por el Worker 2.
uiSlice.js:
Estado: { selectedCountry: 'USA', chartData: {}, analysisReport: null, status: 'loading', notifications: [] }
Propósito: Controla la UI. Almacena los datos listos para el gráfico (del Worker 3) y el reporte (del Worker 4). Las notificaciones son llenadas por el Factory.
Tareas en Segundo Plano (Web Workers)

boot.worker.js (Carga Estática Masiva):
fetch('https://disease.sh/v3/covid-19/all') (Datos Globales)
fetch('https://disease.sh/v3/covid-19/countries') (Lista de Países)
Tarea: Cargar todos los datos fijos de la plataforma al inicio.
Lógica: El Facade le da la orden. El worker ejecuta Promise.all:
Beneficio: La app se muestra instantáneamente mientras los datos base se cargan en segundo plano.
liveFeed.worker.js (Feed en Vivo - Sujeto Observer):
Tarea: Simular un feed de datos en tiempo real.
Lógica: Corre un setInterval(60000) (1 minuto). En cada tick, vuelve a hacer fetch('https://disease.sh/v3/covid-19/countries') para obtener los datos más frescos.
Beneficio: Es el Sujeto del Patrón Observer. El Facade (Observador) recibe estos datos y despacha liveDataSlice.actions.setAllCountriesData(...).
historical.worker.js (Procesador Histórico):
Tarea: Cargar y procesar datos pesados para los gráficos.
Lógica: El Facade le pide getHistoricalData('USA'). El worker hace fetch('.../historical/USA?lastdays=365'). Este JSON es grande. Luego, el worker itera (bucle for) sobre los 365 puntos para formatearlos para Chart.js (ej. labels: [...], data: [...]).
Beneficio: El fetch y el procesamiento de JSON (CPU-intensivo) no bloquean la UI.
analysis.worker.js (Motor de Análisis - Strategy):
Tarea: Ejecutar análisis estadísticos complejos.
Lógica: El Facade le envía los datos históricos (del Worker 3) y el strategyName ('SEVEN_DAY_TREND'). El worker importa las clases del Patrón Strategy:
import { SevenDayTrendStrategy, MortalityRateStrategy } from ...
const strategy = new strategies[strategyName]();
const report = strategy.analyze(historicalData);
Beneficio: Análisis estadísticos complejos (promedios móviles, tasas) se ejecutan en un hilo separado.
Integración de Patrones de Diseño

Patrón Singleton (services/apiService.js):
renderAuth.js llama a apiService.login(user, pass).
apiService.login (que es async) hace fetch.
En el .then(), llama a store.dispatch(authSlice.actions.setLoginSuccess(data)) y guarda el token.
En el .catch(), llama a store.dispatch(uiSlice.actions.addNotification(...)).
Se crea una única instancia de ApiService que almacena la baseUrl (para DummyJSON) y el token.
Flujo "Sin Thunk":
Patrón Facade (services/workerFacade.js):
Es el "cerebro" que conecta la UI con los 4 workers. Se inicializa con new WorkerFacade(store).
Oculta toda la lógica de postMessage y onmessage.
Expone métodos limpios: facade.startSimulations(), facade.getHistoricalData('USA'), facade.runAnalysis(data, 'MORTALITY_RATE').
El Facade contiene el store y es el único lugar (aparte de apiService) que puede dispatch acciones síncronas en respuesta a eventos asíncronos.
Patrón Factory (patterns/factory/NotificationFactory.js):
Cuando el Facade recibe una alerta del Worker 2 (ej. "Spike in USA"):
const notif = NotificationFactory.create('alert', '¡Alerta de pico de casos en USA!').
El Factory crea un objeto { id: 'uuid', type: 'alert', message: '...' }.
El Facade despacha store.dispatch(uiSlice.actions.addNotification(notif)).
Patrón Strategy (analysis.worker.js y patterns/strategy/):
Permite al usuario elegir el tipo de análisis.
El worker analysis.worker.js recibe el strategyName.
const strategy = new strategies[strategyName]();
const report = strategy.analyze(historicalData);
Patrón Observer (Doble):
Observador 1 (Workers): El workerFacade observa a los workers (Sujetos). this.liveFeedWorker.onmessage = (e) => { ... }. El Facade reacciona a los mensajes de los workers (Sujetos) y despacha a Redux.
Observador 2 (Redux Store): El main.js observa el store de Redux (Sujeto). store.subscribe(() => { ... }). Por ejemplo, cuando main.js ve que authSlice.status cambió a succeeded, reacciona llamando a facade.startSimulations() e iniciando el flujo de promesas anidadas.
Patrón Módulo (Nativo de ES Modules):
Toda la arquitectura del proyecto se basa en import y export.
 

Flujo de Datos (Promesas Anidadas)

Este flujo se activa inmediatamente después de un login exitoso, manejado por el apiService y main.js.

(UI): renderAuth.js llama a apiService.login('user', 'pass').
(Fetch 1): apiService hace POST /auth/login.
(Then 1): La promesa se resuelve. apiService despacha authSlice.actions.setLoginSuccess(data) y guarda el userId.
(Observador de Redux): El main.js (suscrito al store) detecta el cambio en authSlice. Ahora, fuera de Redux, inicia la cadena de promesas anidadas:
console.log('Login detectado, cargando datos del analista...');
apiService.get('/users/' + data.id) (Carga datos del analista)
(Then 2 - Anidado): Cuando los datos del analista llegan:
console.log('Analista cargado, buscando watchlist...');
Promesa Anidada - Fetch 2: return apiService.get('/users/' + data.id + '/posts') (Carga su "watchlist" simulada)
(Then 3 - Anidado): Cuando la watchlist (posts) llega:
const countries = posts.map(post => post.title); // ej. ['USA', 'Brazil']
store.dispatch(watchlistSlice.actions.setWatchlist(countries)) (Acción Plana)
console.log('Watchlist cargada, buscando datos en vivo de esos países...');
Promesa Anidada - Fetch 3 (Paralela):
const promises = countries.map(country => fetch('https://disease.sh/v3/covid-19/countries/' + country))
return Promise.all(promises)
(Then 4 - Final): Cuando todos los datos en vivo de la watchlist llegan:
console.log('¡Flujo de promesas anidadas completado!');
store.dispatch(liveDataSlice.actions.setInitialWatchlistData(liveData)) (Acción plana)
(Catch): Si cualquier promesa en la cadena falla:
const notif = NotificationFactory.create('error', err.message)
store.dispatch(uiSlice.actions.addNotification(notif))