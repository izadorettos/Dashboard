<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$host = "localhost";
$db_name = "dashboard";
$username = "root";
$password = "";

try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // ==========================================
    //  GET: Listar Transações
    // ==========================================
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        
        // CORREÇÃO: ORDER BY t.date DESC (conforme solicitado e erro relatado)
        $query = "SELECT t.*, c.name as category 
                  FROM transactions t 
                  LEFT JOIN categories c ON t.category_id = c.id 
                  ORDER BY t.date DESC";
        
        $stmt = $conn->prepare($query);
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Casting numérico
        foreach ($results as &$row) {
            $row['amount'] = (float)$row['amount'];
        }

        echo json_encode($results);

    } 
    // ==========================================
    //  POST: Criar Nova Transação
    // ==========================================
    elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        
        $data = json_decode(file_get_contents("php://input"), true);

        if (!$data) {
            throw new Exception("Nenhum dado recebido.");
        }

        $description = $data['description'] ?? 'Nova Transação';
        $amount = (float)($data['amount'] ?? 0);
        $type = $data['type'] ?? 'expense';
        $categoryId = $data['category_id'] ?? null;
        $date = $data['date'] ?? date('Y-m-d');

        if ($type === 'expense') {
            $amount = -abs($amount);
        } else {
            $amount = abs($amount);
        }

        // CORREÇÃO: Usando coluna 'date' e INCLUINDO 'type' que estava faltando
        $query = "INSERT INTO transactions (description, amount, type, category_id, date) 
                  VALUES (:description, :amount, :type, :category_id, :date)";
        
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':amount', $amount);
        $stmt->bindParam(':type', $type);
        $stmt->bindParam(':category_id', $categoryId);
        $stmt->bindParam(':date', $date);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["message" => "Transação criada com sucesso!", "id" => $conn->lastInsertId()]);
        } else {
            throw new Exception("Falha ao inserir transação.");
        }
    }
    // ==========================================
    //  DELETE: Remover Transação
    // ==========================================
    elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        
        $id = $_GET['id'] ?? null;

        if (!$id) {
            throw new Exception("ID não fornecido.");
        }

        $stmt = $conn->prepare("DELETE FROM transactions WHERE id = :id");
        $stmt->bindParam(':id', $id);

        if ($stmt->execute()) {
            echo json_encode(["message" => "Transação removida com sucesso!"]);
        } else {
            throw new Exception("Falha ao remover transação.");
        }
    }
    
    // Handle Preflight for CORS
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        exit(0);
    }

} catch(Exception $e) {
    http_response_code(200); 
    echo json_encode(["error" => $e->getMessage()]);
}
?>