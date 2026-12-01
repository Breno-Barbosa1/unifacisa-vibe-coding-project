ALTER TABLE "produto" ADD CONSTRAINT "produto_preco_custo_check" CHECK ("preco_custo" >= 0);
ALTER TABLE "produto" ADD CONSTRAINT "produto_preco_venda_check" CHECK ("preco_venda" >= 0);
ALTER TABLE "produto" ADD CONSTRAINT "produto_quantidade_check" CHECK ("quantidade" >= 0);
ALTER TABLE "item_venda" ADD CONSTRAINT "item_venda_quantidade_check" CHECK ("quantidade" > 0);
ALTER TABLE "movimentacao_estoque" ADD CONSTRAINT "movimentacao_quantidade_check" CHECK ("quantidade" > 0);