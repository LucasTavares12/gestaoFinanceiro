-- Banco de dados do Sistema de Gestão Financeira da loja de roupas.
-- Cria o banco "gestaofinanceiro" e as tabelas, sem dados.
-- Pode ser rodado mais de uma vez: não apaga nada que já exista.

CREATE DATABASE IF NOT EXISTS `gestaofinanceiro`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `gestaofinanceiro`;

-- Cada linha do antigo caderno: uma venda do dia, com o valor e a forma de pagamento.
-- Venda em dinheiro pode ter troco (saída de caixa): troco_valor + troco_forma (dinheiro ou Pix).
-- `valor` é o valor da venda (soma dos produtos); o cliente entregou valor + troco_valor.
-- Sem troco (valor certinho), as duas colunas ficam NULL.
-- Venda no cartão de crédito pode guardar a bandeira, as parcelas e o valor cobrado na maquininha
-- (valor da venda + taxa repassada ao cliente). Os totais usam sempre `valor`, o da venda.
CREATE TABLE IF NOT EXISTS `vendas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `data_venda` date NOT NULL,
  `valor` decimal(10,2) NOT NULL,
  `forma_pagamento` enum('DINHEIRO','PIX','CARTAO_DEBITO','CARTAO_CREDITO') COLLATE utf8mb4_unicode_ci NOT NULL,
  `observacao` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `troco_valor` decimal(10,2) DEFAULT NULL,
  `troco_forma` enum('DINHEIRO','PIX') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cartao_bandeira` enum('VISA','MASTERCARD','ELO','HIPERCARD','AMEX') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cartao_parcelas` tinyint DEFAULT NULL,
  `cartao_valor_cobrado` decimal(10,2) DEFAULT NULL,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_vendas_data` (`data_venda`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contas que entram com e-mail e senha. A primeira (MASTER) é criada pela tela de login,
-- no primeiro acesso. Funcionários do balcão não têm conta.
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `senha_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `perfil` enum('MASTER','GERENTE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `criado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_usuarios_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Meta de vendas de cada mês (AAAA-MM), definida pelo master no dashboard.
CREATE TABLE IF NOT EXISTS `metas` (
  `mes` char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor` decimal(12,2) NOT NULL,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`mes`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Identidade visual escolhida pelo master no painel (uma linha só, id = 1).
-- Sem linha, o sistema usa o padrão: fundo branco, textos pretos e destaque laranja.
CREATE TABLE IF NOT EXISTS `personalizacao` (
  `id` tinyint NOT NULL,
  `cor_fundo` char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cor_texto` char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cor_destaque` char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` mediumtext COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Se o balcão simula as parcelas no crédito (uma linha só, id = 1). Sem linha: desligado,
-- e a venda no crédito é registrada só com o valor e a forma de pagamento.
CREATE TABLE IF NOT EXISTS `simulacao_credito` (
  `id` tinyint NOT NULL,
  `ativa` tinyint(1) NOT NULL,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Taxas do cartão no crédito, em %, por bandeira e número de parcelas (1 = à vista, até 10).
-- O master preenche no painel; sem linhas, a simulação usa taxas de exemplo.
CREATE TABLE IF NOT EXISTS `taxas_cartao` (
  `bandeira` enum('VISA','MASTERCARD','ELO','HIPERCARD','AMEX') COLLATE utf8mb4_unicode_ci NOT NULL,
  `parcelas` tinyint NOT NULL,
  `taxa` decimal(5,2) NOT NULL,
  `atualizado_em` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`bandeira`,`parcelas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
