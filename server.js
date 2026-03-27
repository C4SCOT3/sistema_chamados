import Fastify from 'fastify';
import pg from 'pg';

const app = Fastify();
const { Pool } = pg;

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'sistema_chamados',
    password: 'senai',
    port: 5432,
});

app.post('/usuarios', async (request, reply) => {
    const { nome, email, senha } = request.body;
    await pool.query('INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3)', [nome, email, senha]);
    return reply.status(201).send({ message: "Usuário cadastrado!" });
});

app.post('/chamados', async (request, reply) => {
    const { titulo, descricao, responsavel_id } = request.body;
    const result = await pool.query(
        'INSERT INTO chamados (titulo, descricao, responsavel_id) VALUES ($1, $2, $3) RETURNING *',
        [titulo, descricao, responsavel_id]
    );
    return result.rows[0];
});

app.get('/chamados/responsavel/:id', async (request) => {
    const { id } = request.params;
    const result = await pool.query('SELECT * FROM chamados WHERE responsavel_id = $1', [id]);
    return result.rows;
});

app.get('/chamados/:id', async (request) => {
    const { id } = request.params;
    const result = await pool.query('SELECT * FROM chamados WHERE id = $1', [id]);
    return result.rows[0];
});

app.put('/chamados/:id', async (request) => {
    const { id } = request.params;
    const { titulo, descricao } = request.body;
    await pool.query('UPDATE chamados SET titulo = $1, descricao = $2 WHERE id = $3', [titulo, descricao, id]);
    return { message: "Chamado atualizado!" };
});

app.delete('/chamados/:id', async (request) => {
    const { id } = request.params;
    await pool.query('DELETE FROM chamados WHERE id = $1', [id]);
    return { message: "Chamado removido!" };
});

app.listen({ port: 3000 });