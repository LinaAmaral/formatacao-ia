<task>
    Painel de Clima
</task>

<goal>
    Permitir que o usuário digite uma cidade e veja o clima atual dela, com os dados buscados a partir do backend existente.
</goal>

<requirements>
    Negócio:
    - Usuário digita o nome de uma cidade e visualiza o clima atual dessa cidade.
    - Opcionalmente, o sistema usa a geolocalização do navegador para sugerir automaticamente a cidade do usuário.
    - Os dados de clima vêm da API pública Open-Meteo, gratuita e sem necessidade de API key.

    Arquitetura:
    - O backend é o único responsável por se comunicar com as APIs externas da Open-Meteo (geocoding e forecast).
    - O frontend não chama a Open-Meteo diretamente; busca os dados somente através do backend existente.
    - O backend expõe um endpoint próprio que recebe a cidade (ou coordenadas) do frontend, consulta a Open-Meteo e retorna os dados já formatados.

    UI/UX:
    - Campo de texto para digitar o nome da cidade e ação para buscar o clima.
    - Exibição do clima atual (temperatura e condição) após a busca.
    - Feedback de carregamento durante a busca e de erro quando a cidade não é encontrada ou a busca falha.
</requirements>

<api_contracts>
    APIS externas:
    - Open-Meteo Geocoding API: GET https://geocoding-api.open-meteo.com/v1/search - converte nome de cidade em coordenadas (latitude/longitude).
    - Open-Meteo Weather API: GET https://api.open-meteo.com/v1/forecast - retorna o clima atual a partir de coordenadas.

    APIs de backend:
    - GET /api/weather?city={cidade} - consulta o clima atual de uma cidade.
    - Resposta de sucesso: JSON com cidade, país, coordenadas e dados do clima atual (temperatura, condição etc.), obtidos via Open-Meteo.
    - Respostas de erro: 400 quando faltar o parâmetro de busca, 404 quando a cidade não for encontrada, 502 quando a Open-Meteo falhar.
</api_contracts>

<acceptance_criteria>
    - Dado que o usuário digita o nome de uma cidade válida, quando ele busca, então o painel exibe o clima atual dessa cidade.
    - Dado que o navegador permite acesso à localização, quando o painel carrega, então o sistema sugere automaticamente a cidade do usuário.
    - Dado que o usuário busca uma cidade inexistente ou a busca falha, quando a resposta chega, então o painel exibe uma mensagem de erro, sem derrubar a aplicação.
</acceptance_criteria>

<constraints>
    - FAÇA: implemente um endpoint no backend que o frontend consome para obter os dados do clima.
    - NÃO FAÇA: chamar as APIs da Open-Meteo diretamente do frontend.
    - NUNCA: exigir API key do usuário para usar o painel de clima.
</constraints>
