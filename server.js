import express from 'express'
import bcrypt from 'bcrypt'
import path from 'path'
import { fileURLToPath } from 'url'
import session from 'express-session'
import ejs from 'ejs'

const port = 3000
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()

// configuração do ejs:

app.engine('ejs', ejs.renderFile)
app.set('view engine', 'ejs')
app.set('views',path.join(__dirname,'/views'))

app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static('public'))
app.use(session({
    secret: 'sessionkey$adw3332!',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        sameSite: 'strict'        
    }
}))

// Variáveis de teste

const users = [{nome:'Fornecedor da Silva' ,
    email: "fornecedor@service.com", 
    senha: "$2b$10$9TvJe4RrSXEUAYRN8vGXLuvHzeYPVTkxJAPPPwvn3fuvYWSK9RVam",
    telefone: '(11) 99999-1111',
    produto_servico: 'Serviços Elétricos',
    descricao: 'Manutenção elétrica predial',
    dias_disponiveis: ['terça-feira','quarta-feira','quinta-feira'],
    horarios_disponiveis: ['Manhã','Tarde'],
    referencias: [],
    tipo: "Fornecedor"}]

const produtos = [
        {
          nome: "Usuário da Silva",
          email: "fornecedor@service.com",
          telefone: "(11) 99999-1111",
          categoria: "Manutenção",
          subcategoria: "Serviços Elétricos",
          valor: "R$ 150,00",
          avaliacao: "4.5"
        },
        {
          nome: "Maria Souza",
          email: "maria@email.com",
          telefone: "(11) 98888-2222",
          categoria: "Beleza",
          subcategoria: "Cabeleireira",
          valor: "R$ 80,00",
          avaliacao: "4.8"
        },
        {
          nome: "Carlos Pereira",
          email: "carlos@email.com",
          telefone: "(11) 97777-3333",
          categoria: "Reforma",
          subcategoria: "Serviços de Pintura",
          valor: "R$ 500,00",
          avaliacao: "4.7"
        }
    ];

// Rotas do node:

app.get('/home',(req,res)=>{
    // Verificação de login realizado ou não
    if (req.session.authorized){
        res.render('home',{authorized:true})
    }
    else {res.render('home',{authorized:false})}
})

app.get('/',(req,res)=>{
    if (req.session.authorized){
        res.redirect('/sistema',)
    } else {
        res.redirect('/home')
    }
})

app.get('/cadastro-morador', (req,res)=>{
    res.render('cad_morador')
})

app.get('/cadastro-fornecedor', (req,res)=>{
    res.render('cad_fornecedor')
})

app.get('/login',(req,res)=>{
    if (req.session.authorized){
        res.redirect('/sistema')
    } else {
        res.render('login')
    }
})

app.get('/sistema',(req,res)=>{
    if (req.session.authorized){
        res.render('sistema',{authorized:true,user:req.session.user})
    }
    else {res.render('home',{authorized:false})}
})


app.get('/inserir_prod_serv',(req,res)=>{

    let user = req.session.user
    if (req.session.authorized){
        res.render('inserir_prod_serv', { user })
    } else {
        res.redirect('/')
    }
})

app.post('/new_prod_serv',(req,res)=>{
    try {
        let user = req.session.user
        let valorRaw = req.body.valor
        let prod = {
            nome : user.nome,
            email: user.email,
            telefone : user.telefone,
            categoria : user.produto_servico,
            subcategoria : req.body.produto_servico,
            valor: `R$ ${valorRaw.toString()}`}
        produtos.push(prod)
        console.log(produtos)
        res.redirect('/vitrine')
    } catch(e) {
        res.status(902).send()
    }
})

app.get('/suporte',(req,res)=>{
    if(req.session.authorized){
        res.render('suporte')
    } else {
        res.redirect('/')
    }
})


// Cria os elementos da lista no html:

function listarProdutos(res){
    try{
        let lista = ''
        produtos.forEach(item =>{
        let buttonText = `Entrar em contato com ${item.nome}, prestador de ${item.subcategoria}`;
        let novoitem = `<div class="produto-card">
                        <div>
                            <h4>${item.subcategoria}</h4>
                            <p><strong>Prestador:</strong> ${item.nome}</p>
                            <p><strong>Contato:</strong> ${item.telefone} | ${item.email}</p>
                            <p><strong>Categoria:</strong> ${item.categoria}</p>
                            <p><strong>Valor:</strong> ${item.valor}</p>
                            <p><strong>Avaliação:</strong> <span role="img" aria-label="Avaliação de ${item.avaliacao} de 5 estrelas">⭐</span> ${item.avaliacao}</p>
                        </div>
                        <button class="action-btn" aria-label="${buttonText}">Entrar em Contato</button>
                        </div>
                        `
        lista = lista + novoitem
    })
    return res, lista

    } catch (error) {
        console.error('💥 Erro:', error);
        res.status(509).send()
    }

    }

app.get('/vitrine',(req,res)=>{
    if(req.session.authorized){
        res.render('vitrine', { lista_produtos: listarProdutos(res) })
    } else {
        res.redirect('/')
    }
})

app.get('/logout',(req,res)=>{
    req.session.destroy()
    res.redirect('/home')
})

// Função de erro: (não vai possuir route para evitar bugs ou quedas)

function error_page(res, nxt_page, display_error) {
    res.render('error', {res, nxt_page , display_error })
}

// criação de usuário tipo morador

app.post('/criar_morador', async (req,res)=>{
    try {
        console.log('🎯 Rota /criar_morador foi chamada!');
        console.log('📦 Body recebido:', req.body);
        const emailExists = users.find(user => user.email === req.body.email);
        if (emailExists) {
            return res.status(400).json({ 
                error: 'Email já cadastrado',
                message: 'Este email já está em uso. Tente fazer login ou use outro email.'
            });
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
        const user = { 
            nome: req.body.nome,
            email: req.body.email,
            senha: hashedPassword,
            telefone: req.body.telefone,
            genero: req.body.genero,
            estado: req.body.estado,
            cidade: req.body.cidade,
            endereco: req.body.endereco,
            interesse: req.body.interesse,
            datanasc: req.body.datanasc,
            tipo: "Morador"
         }
        users.push(user) // Quando o BD estiver integrado, deve ser alterada para a função de criação de registro
        res.redirect('/login')
    } catch (error) {
        console.error('💥 Erro:', error);
        res.status(500).send()
    }
})

//  criação de usuário tipo fornecedor

app.post('/criar_fornecedor', async (req,res)=>{
    try {
        const emailExists = users.find(user => user.email === req.body.email);
        if (emailExists) {
            return res.status(400).json({ 
                error: 'Email já cadastrado',
                message: 'Este email já está em uso. Tente fazer login ou use outro email.'
            });
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
        const user = { 
            nome: req.body.nome,
            email: req.body.email,
            senha: hashedPassword,
            telefone: req.body.telefone,
            produto_servico: req.body.produto_servico,
            descricao: req.body.descricao,
            dias_disponiveis: req.body.dias_disponiveis||[],
            horarios_disponiveis: req.body.horarios_disponiveis||[],
            referencias: req.body.referencias,
            tipo: "Fornecedor"
         }
        users.push(user) // Quando o BD estiver integrado, deve ser alterada para a função de criação de registro
        res.redirect('/login')
    } catch {
        res.status(500).send()
    }
})

// Verificação de duplicação

app.post('/check-email', (req, res) => {
    const emailExists = users.find(user => user.email === req.body.email)
    res.json({ available: !emailExists })
})


// login de usuário

app.post('/users/login', async (req,res)=>{
    const user = users.find(user => user.email === req.body.email)
    if (!user) {
        return error_page(res,'/','Usuário não encontrado')
    }
    try {
        if(await bcrypt.compare(req.body.senha, user.senha)){
            req.session.user = user
            req.session.authorized = true
            res.redirect('/sistema')
        } else {
            return error_page(res, '/login', 'Senha incorreta');
        }
    } catch {
        res.status(500).send()
    }
})

app.listen(port, ()=>{
    console.log(`App rodando em http://localhost:${port}`)
})