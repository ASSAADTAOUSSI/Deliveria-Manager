-- Create databases for all microservices
CREATE DATABASE IF NOT EXISTS client_db;
CREATE DATABASE IF NOT EXISTS order_db;
CREATE DATABASE IF NOT EXISTS delivery_db;

-- Grant privileges to root user for all databases
GRANT ALL PRIVILEGES ON client_db.* TO 'root'@'%';
GRANT ALL PRIVILEGES ON order_db.* TO 'root'@'%';
GRANT ALL PRIVILEGES ON delivery_db.* TO 'root'@'%';

FLUSH PRIVILEGES;

