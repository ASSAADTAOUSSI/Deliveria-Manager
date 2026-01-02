# Docker Database Setup

This project uses Docker to run the MySQL database.

## Prerequisites

- Docker and Docker Compose installed on your system

## Starting the Database

To start the MySQL database container:

```bash
docker-compose up -d
```

This will:
- Start a MySQL 8.0 container
- Create three databases: `client_db`, `order_db`, and `delivery_db`
- Expose MySQL on port 3306 (localhost:3306)
- Use the root password: `rootpassword`

## Stopping the Database

To stop the database container:

```bash
docker-compose down
```

To stop and remove all data (volumes):

```bash
docker-compose down -v
```

## Database Connection Details

- **Host:** localhost
- **Port:** 3306
- **Username:** root
- **Password:** rootpassword
- **Databases:**
  - `client_db` (for client-service)
  - `order_db` (for order-service)
  - `delivery_db` (for deliveryy-service)

## Checking Database Status

To check if the database is running:

```bash
docker-compose ps
```

To view database logs:

```bash
docker-compose logs mysql
```

## Connecting to the Database

You can connect to the database using any MySQL client:

```bash
mysql -h localhost -P 3306 -u root -prootpassword
```

Or using Docker:

```bash
docker exec -it delivery-mysql mysql -u root -prootpassword
```

