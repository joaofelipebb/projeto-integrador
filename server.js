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

app.engine('html', ejs.renderFile)
app.set('view engine', 'html')
app.set('views',path.join(__dirname,'/views'))

app.use(express.json())
app.use(express.static('public'))
app.use(session({
    secret: 'sessionkey$adw3332!',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: true,
        sameSite: 'strict'        
    }
}))

const users = [{name:'Name',email:'e-mail',password: 'Password',role:'Admin'}]

// Rotas do node:

app.get('/home',(req,res)=>{
    res.render('home')
})

app.get('/',(req,res)=>{
    res.redirect('/home')
})

app.get('/cadastro-morador', (req,res)=>{
    res.sendFile(path.join(__dirname,'public', 'cad_morador','index.html'))
})

app.get('/cadastro-fornecedor', (req,res)=>{
    res.sendFile(path.join(__dirname,'public', 'cad_fornecedor','index.html'))
})

app.get('/login',(req,res)=>{
    res.sendFile(path.join(__dirname,'public','login','index.html'))
})

// ###########################################################

//IGNORAR ESSAS PRÓXIMAS LINHAS POR ENQUANTO, REFERENTES AO CREDENCIAMENTO

// ###########################################################

app.get('/users', (req,res)=>{
    res.json(users)
})

app.post('/users', async (req,res)=>{
    try {
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.password, salt)
        const user = { name: req.body.name, password: hashedPassword }
        users.push(user)
        res.status(201).send()
    } catch {
        res.status(500).send()
    }
})

app.post('/login', async (req,res)=>{
    const user = users.find(user => user.name === req.body.name)
    if (user == null) {
        return res.status(400).send('Cannot find user.')
    }
    try {
        if(await bcrypt.compare(req.body.password, user.password)){
            res.send('Success')
        } else {
            res.send('Not Allowed')
        }
    } catch {
        res.status(500).send()
    }
})

app.listen(port, ()=>{
    console.log(`App rodando em http://localhost:${port}`)
})