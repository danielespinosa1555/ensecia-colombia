<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

define('API_BASE_URL', 'https://api-colombia.com/api/v1');

function hacerPeticion($url) {
    $ch = curl_init();
    
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_HTTPHEADER, array(
        'Accept: application/json',
        'User-Agent: Mozilla/5.0'
    ));
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    
    curl_close($ch);
    
    if ($error) {
        return json_encode(array('error' => 'Error de conexión: ' . $error));
    }
    
    if ($httpCode !== 200) {
        return json_encode(array('error' => 'Error HTTP: ' . $httpCode));
    }
    
    // CAMBIO IMPORTANTE: No decodificar y re-encodear
    // Retornar el JSON directamente tal como viene de la API
    return $response;
}

function obtenerDepartamentos() {
    $url = API_BASE_URL . '/Department';
    return hacerPeticion($url);
}

function obtenerSitiosTuristicos() {
    $url = API_BASE_URL . '/TouristicAttraction';
    return hacerPeticion($url);
}

$endpoint = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';

switch ($endpoint) {
    case 'departamentos':
        $resultado = obtenerDepartamentos();
        // Ya viene en JSON, solo imprimirlo
        echo $resultado;
        break;
        
    case 'turisticos':
        $resultado = obtenerSitiosTuristicos();
        // Ya viene en JSON, solo imprimirlo
        echo $resultado;
        break;
        
    default:
        echo json_encode(array(
            'error' => 'Endpoint no válido. Usa: ?endpoint=departamentos o ?endpoint=turisticos'
        ), JSON_UNESCAPED_UNICODE);
        break;
}
?>