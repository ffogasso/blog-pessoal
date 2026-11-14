const GLib = imports.gi.GLib;
const ByteArray = imports.byteArray;
const source = ByteArray.toString(GLib.file_get_contents('js/script.js')[1]);
let assertions = 0;
function assert(condition, message) {
    assertions++;
    if (!condition) throw new Error(message);
}
class ElementMock {
    constructor() {
        this.dataset = {};
        this.attributes = {};
        this.handlers = {};
        this.textContent = '';
        this.disabled = false;
        this.hidden = true;
        this.value = '';
        this.classes = new Set();
        this.classList = {
            add: name => this.classes.add(name),
            remove: name => this.classes.delete(name),
            toggle: (name, enabled) => enabled ? this.classes.add(name) : this.classes.delete(name)
        };
    }
    setAttribute(key, value) { this.attributes[key] = String(value); }
    getAttribute(key) { return this.attributes[key]; }
    addEventListener(name, callback) { this.handlers[name] = callback; }
    dispatch(name, event = {}) { if (this.handlers[name]) this.handlers[name](event); }
    focus() { this.focused = true; }
    get validity() { return { typeMismatch: this.type === 'email' && !/^[^\s@]+@[^\s@]+$/.test(this.value.trim()) }; }
}
function createStorage(seed = {}, blocked = false) {
    const values = new Map(Object.entries(seed));
    return {
        getItem(key) { if (blocked) throw Error('Bloqueado'); return values.get(key) || null; },
        setItem(key, value) { if (blocked) throw Error('Bloqueado'); values.set(key, value); }
    };
}
function page(storage, contact = false) {
    const elements = new Map();
    for (const id of ['theme-toggle','font-decrease','font-increase','font-reset','font-current','preferences-status','preferences']) elements.set(id, new ElementMock());
    const root = new ElementMock();
    const fields = [];
    let form = null;
    if (contact) {
        form = new ElementMock();
        for (const id of ['nome','email','assunto','mensagem']) {
            const field = new ElementMock(); field.id=id;field.type=id==='email'?'email':'text';
            fields.push(field);elements.set(id,field);elements.set(`${id}-error`,new ElementMock());
        }
        elements.set('form-feedback',new ElementMock());
        elements.set('submit',new ElementMock());elements.get('submit').disabled=true;
        form.querySelectorAll = () => fields;
        form.querySelector = () => elements.get('submit');
    }
    const document = {
        documentElement:root,
        getElementById:id=>id==='contact-form'?form:elements.get(id),
        querySelector:selector=>selector==='[data-preferences]'?elements.get('preferences'):form,
        addEventListener(name,callback) { if(name==='DOMContentLoaded')this.ready=callback; }
    };
    new Function('document','localStorage',source)(document,storage);
    assert(root.dataset.theme!==undefined,'Preferências aplicadas antes de DOMContentLoaded');
    document.ready();
    return {root,elements,fields,form,click:id=>elements.get(id).dispatch('click')};
}
const storage=createStorage();
let current=page(storage);
assert(current.root.dataset.theme==='light','Tema claro inicial');
assert(!current.elements.get('preferences').hidden,'Controles habilitados com JS');
current.click('theme-toggle');
assert(current.root.dataset.theme==='dark','Ativa tema escuro');
assert(current.elements.get('theme-toggle').getAttribute('aria-pressed')==='true','Estado acessível do tema');
assert(current.elements.get('theme-toggle').textContent==='Tema: escuro','Rótulo indica tema ativo');
current.click('font-increase');
assert(current.root.dataset.fontSize==='110','Aumento progressivo');
current=page(storage);
assert(current.root.dataset.theme==='dark' && current.root.dataset.fontSize==='110','Preferências persistem em recarga/nova página simulada');
for(let i=0;i<10;i++)current.click('font-increase');
assert(current.root.dataset.fontSize==='130' && current.elements.get('font-increase').disabled,'Limite superior');
for(let i=0;i<10;i++)current.click('font-decrease');
assert(current.root.dataset.fontSize==='90' && current.elements.get('font-decrease').disabled,'Limite inferior');
current.click('font-reset');assert(current.root.dataset.fontSize==='100','Restaura tamanho');
current.click('theme-toggle');assert(current.root.dataset.theme==='light','Retorna ao tema claro');
current=page(createStorage({'blog-theme':'invalid','blog-font-size':'999'}));
assert(current.root.dataset.theme==='light' && current.root.dataset.fontSize==='100','Ignora preferências inválidas');
current=page(createStorage({},true));current.click('theme-toggle');current.click('font-increase');
assert(current.root.dataset.theme==='dark' && current.root.dataset.fontSize==='110','Controles funcionam com armazenamento bloqueado');
assert(current.elements.get('preferences-status').textContent.includes('bloqueou'),'Informa falha ao salvar');
current=page(createStorage(),true);
assert(!current.elements.get('submit').disabled && current.form.noValidate,'Habilita validação JS do formulário');
let prevented=false;
const submit=()=>current.form.dispatch('submit',{preventDefault(){prevented=true;}});
submit();assert(prevented,'Impede envio real');
for(const field of current.fields){
    assert(field.getAttribute('aria-invalid')==='true',`Marca ${field.id} vazio`);
    assert(current.elements.get(`${field.id}-error`).textContent.length>0,`Aviso próximo de ${field.id}`);
}
assert(current.fields[0].focused,'Foco no primeiro campo inválido');
current.elements.get('nome').value='   ';submit();
assert(current.elements.get('nome').getAttribute('aria-invalid')==='true','Rejeita espaços');
for(const [id,value] of Object.entries({nome:'Filipe',email:'invalido',assunto:'Projeto acadêmico',mensagem:'Olá!'}))current.elements.get(id).value=value;
submit();assert(current.elements.get('email').getAttribute('aria-invalid')==='true','Rejeita e-mail inválido');
current.elements.get('email').value='nome@dominio';submit();
assert(current.elements.get('email').getAttribute('aria-invalid')==='true','E-mail requer domínio completo');
current.elements.get('email').value='nome@exemplo.com';current.elements.get('email').dispatch('input');
assert(current.elements.get('email-error').textContent==='' && !current.elements.get('email').classes.has('field-invalid'),'Remove aviso ao corrigir');
submit();
const feedback=current.elements.get('form-feedback');
assert(feedback.classes.has('form-success') && feedback.textContent.includes('nenhuma mensagem foi enviada'),'Sucesso informa somente validação');
for(const field of current.fields)assert(field.getAttribute('aria-invalid')==='false',`Campo ${field.id} válido`);
current.elements.get('mensagem').value='';current.elements.get('mensagem').dispatch('input');
assert(feedback.textContent==='' && !feedback.classes.has('form-success'),'Edição limpa sucesso anterior');
submit();assert(current.elements.get('mensagem').getAttribute('aria-invalid')==='true','Valida novamente após edição');
print(`${assertions} verificações: tema, persistência simulada, fonte, armazenamento bloqueado e formulário OK.`);
