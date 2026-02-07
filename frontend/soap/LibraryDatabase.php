<?php
require_once DIR . '/../config/database.php';

class LibraryDatabase {
    private $pdo;
    
    public function __construct() {
        $this->pdo = DatabaseConfig::getConnection();
        $this->pdo->exec("SET NAMES 'utf8mb4'");
        $this->pdo->exec("SET CHARACTER SET utf8mb4");
    }
    
    // ... остальные методы без изменений ...

    public function getAllPhysicalBooks() {
        try {
            // ИСПРАВЛЕНО: $this->pdo вместо $this->conn
            $stmt = $this->pdo->prepare("
                SELECT * FROM physical_books 
                ORDER BY title ASC
            ");
            $stmt->execute();
            
            $books = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $books[] = [
                    'inventory_number' => $row['inventory_number'],
                    'title' => $row['title'],
                    'author' => $row['author'],
                    'year' => $row['year'],
                    'location' => $row['location'],
                    'status' => $row['status']
                ];
            }
            
            return $books;
            
        } catch (PDOException $e) {
            throw new Exception("Database error: " . $e->getMessage());
        }
    }
}
?>