<task>
    Painel de Clima
</task>

<goal>
    Permitir que o usuário digite uma cidade e veja o clima atual dela, além da previsão dos próximos 7 dias, com os dados buscados a partir do backend existente.
</goal>

<requirements>
    Negócio:
    - Usuário digita o nome de uma cidade e visualiza o clima atual dessa cidade, com temperatura em °C.
    - Usuário também visualiza a temperatura mínima, a temperatura máxima, a velocidade do vento (em km/h) e a condição do tempo para os próximos 7 dias.
    - Opcionalmente, o sistema usa a geolocalização do navegador para sugerir automaticamente a cidade do usuário; se a permissão for negada ou não suportada, o usuário ainda consegue buscar manualmente por cidade.
    - Os dados de clima vêm da API pública Open-Meteo, gratuita e sem necessidade de API key.

    Arquitetura:
    - O backend é o único responsável por se comunicar com as APIs externas da Open-Meteo (geocoding e forecast).
    - O frontend não chama a Open-Meteo diretamente; busca os dados somente através do backend existente.
    - O backend expõe um endpoint próprio que recebe a cidade (ou coordenadas) do frontend, consulta a Open-Meteo e retorna os dados já formatados.

    UI/UX:
    - Campo de texto para digitar o nome da cidade e ação para buscar o clima.
    - Exibição do clima atual (temperatura e condição) após a busca.
    - Background com gradiente dinâmico que muda de acordo com a condição do tempo atual (ex.: tons claros/azuis para céu limpo, cinza para nublado, azul escuro para chuva, branco/azul claro para neve).
    - Exibição de uma lista ou tabela com os próximos 7 dias, ordenada do dia atual em diante, cada item mostrando a data (dia/mês), temperatura mínima, temperatura máxima, velocidade do vento e condição do tempo.
    - Feedback de carregamento durante a busca e de erro quando a cidade não é encontrada ou a busca falha.
</requirements>

<api_contracts>
    APIS externas:
    - Open-Meteo Geocoding API: GET https://geocoding-api.open-meteo.com/v1/search - converte nome de cidade em coordenadas (latitude/longitude).
    - Open-Meteo Weather API: GET https://api.open-meteo.com/v1/forecast - retorna o clima atual e a previsão diária (temperatura mínima/máxima e velocidade do vento) a partir de coordenadas.

    APIs de backend:
    - GET /api/weather?city={cidade} - consulta o clima atual e a previsão dos próximos 7 dias de uma cidade pelo nome.
    - GET /api/weather?lat={lat}&lon={lon} - consulta o clima atual e a previsão dos próximos 7 dias a partir de coordenadas (usado pela sugestão automática via geolocalização).
    - Resposta de sucesso: JSON com cidade, país, coordenadas, dados do clima atual (temperatura em °C, condição) e lista de 7 dias com data, temperatura mínima (°C), temperatura máxima (°C), velocidade do vento (km/h) e condição do tempo, obtidos via Open-Meteo.
    - Respostas de erro: 400 quando faltar o parâmetro de busca, 404 quando a cidade não for encontrada, 502 quando a Open-Meteo falhar.
</api_contracts>

<acceptance_criteria>
    - Dado que o usuário digita o nome de uma cidade válida, quando ele busca, então o painel exibe o clima atual dessa cidade.
    - Dado que o clima atual é retornado, quando o painel é exibido, então o background muda para um gradiente correspondente à condição do tempo.
    - Dado que a busca retorna dados válidos, quando o painel é exibido, então são mostradas a data, a temperatura mínima, a temperatura máxima, a velocidade do vento e a condição do tempo para os próximos 7 dias, em ordem a partir do dia atual.
    - Dado que o navegador permite acesso à localização, quando o painel carrega, então o sistema sugere automaticamente a cidade do usuário.
    - Dado que o usuário nega a permissão de localização ou o navegador não suporta geolocalização, quando o painel carrega, então ele continua funcional e permite a busca manual por cidade, sem erro bloqueante.
    - Dado que o usuário busca uma cidade inexistente ou a busca falha, quando a resposta chega, então o painel exibe uma mensagem de erro, sem derrubar a aplicação.
</acceptance_criteria>

<constraints>
    - FAÇA: implemente um endpoint no backend que o frontend consome para obter os dados do clima.
    - NÃO FAÇA: chamar as APIs da Open-Meteo diretamente do frontend.
    - NUNCA: exigir API key do usuário para usar o painel de clima.
</constraints>
