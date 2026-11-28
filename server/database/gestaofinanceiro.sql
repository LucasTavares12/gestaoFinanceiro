-- Banco de dados do Sistema de Gestão Financeira da loja de roupas.
-- Cria o banco "gestaofinanceiro" e as tabelas, sem dados.
-- Pode ser rodado mais de uma vez: não apaga nada que já exista.

CREATE DATABASE IF NOT EXISTS `gestaofinanceiro`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `gestaofinanceiro`;

-- Cada linha do antigo caderno: uma venda do dia, com o valor e a forma de pagamento.
CREATE TABLE IF NOT EXISTS `vendas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `data_venda` date NOT NULL,
  `valor` decimal(10,2) NOT NULL,
  `forma_pagamento` enum('DINHEIRO','PIX','CARTAO_DEBITO','CARTAO_CREDITO') COLLATE utf8mb4_unicode_ci NOT NULL,
  `observacao` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_vendas_data` (`data_venda`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
