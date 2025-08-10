class Calculadora {
    constructor(valorPrevioTextElement, valorActualTextElement) {
        this.valorPrevioTextElement = valorPrevioTextElement
        this.valorActualTextElement = valorActualTextElement
        this.expresionTokens = [] // Guarda números y operadores de la expresión
        this.resetOnNextNumber = false // Bandera para saber si iniciar nueva entrada
        this.borrarTodo()
    }

    borrarTodo() {
        this.valorActual = ''
        this.valorPrevio = ''
        this.operacion = undefined
        this.expresionTokens = []
        this.resetOnNextNumber = false
        this.actualizarPantalla()
    }

    borrar() {
        // Si hay valorActual, eliminar último caracter
        if (this.valorActual !== '') {
            this.valorActual = this.valorActual.slice(0, -1)
            this.actualizarPantalla()
            return
        }

        // Si no, retroceder en la expresión quitando último token
        if (this.expresionTokens.length > 0) {
            const last = this.expresionTokens.pop()
                // Si el token quitado es número, ponerlo como valorActual para editar
            if (!['+', '-', 'x', '/'].includes(last)) {
                this.valorActual = last.toString()
            }
            this.actualizarPantalla()
        }
    }

    agregarnumero(numero) {
        // Si se debe reiniciar por nuevo número tras resultado
        if (this.resetOnNextNumber) {
            this.valorActual = ''
            this.expresionTokens = []
            this.resetOnNextNumber = false
        }
        // Evitar doble punto decimal
        if (numero === '.' && this.valorActual.includes('.')) return
        if (numero === '.' && this.valorActual === '') {
            this.valorActual = '0.'
            this.actualizarPantalla()
            return
        }
        // Limitar a 12 caracteres máximo
        if (this.valorActual.length >= 12) return

        this.valorActual += numero.toString()
        this.actualizarPantalla()
    }

    // Convierte símbolos del HTML a los que usa el cálculo
    parseOperacionSimbolo(simbolo) {
        switch (simbolo) {
            case '÷':
                return '/'
            case 'x':
                return 'x'
            default:
                return simbolo
        }
    }

    RealizarOperacion(operacion) {
        if (this.valorActual === '') return

        const op = this.parseOperacionSimbolo(operacion)
        this.expresionTokens.push(this.valorActual)
        this.expresionTokens.push(op)
        this.operacion = op
        this.valorPrevio = this.valorActual
        this.valorActual = ''
        this.resetOnNextNumber = false
        this.actualizarPantalla()
    }

    calcular() {
        if (this.valorActual === '' && this.expresionTokens.length === 0) return

        const tokens = [...this.expresionTokens]
        if (this.valorActual !== '') tokens.push(this.valorActual)
        if (tokens.length === 0) return

        let resultado = parseFloat(tokens[0])
        if (isNaN(resultado)) return

        for (let i = 1; i < tokens.length; i += 2) {
            const op = tokens[i]
            const next = parseFloat(tokens[i + 1])
            if (isNaN(next)) continue

            switch (op) {
                case '+':
                    resultado += next
                    break
                case '-':
                    resultado -= next
                    break
                case 'x':
                    resultado *= next
                    break
                case '/':
                    resultado /= next
                    break
            }
        }

        this.valorActual = resultado.toString()
        this.operacion = undefined
        this.valorPrevio = ''
        this.expresionTokens = []
        this.resetOnNextNumber = true
        this.actualizarPantalla()
    }

    porcentaje() {
        if (this.valorActual === '') return
        const current = parseFloat(this.valorActual)
        if (isNaN(current)) return

        if (this.expresionTokens.length >= 2) {
            const baseToken = this.expresionTokens[this.expresionTokens.length - 2]
            const lastOp = this.expresionTokens[this.expresionTokens.length - 1]
            const base = parseFloat(baseToken) || 0

            if (lastOp === '+' || lastOp === '-') {
                this.valorActual = ((base * current) / 100).toString()
            } else {
                this.valorActual = (current / 100).toString()
            }
        } else {
            this.valorActual = (current / 100).toString()
        }
        this.actualizarPantalla()
    }

    obtenerNumero(numero) {
        if (numero == null || numero === '') return ''
        const cadena = numero.toString()
        const partes = cadena.split('.')
        let intParte = partes[0]
        const decimales = partes[1]

        let signo = ''
        if (intParte.startsWith('-')) {
            signo = '-'
            intParte = intParte.slice(1)
        }
        if (intParte === '') intParte = '0'

        const enterosFormateados = intParte.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        return decimales != null ? `${signo}${enterosFormateados}.${decimales}` : `${signo}${enterosFormateados}`
    }

    actualizarPantalla() {
        this.valorActualTextElement.innerText = this.obtenerNumero(this.valorActual)

        if (this.expresionTokens.length > 0) {
            const formattedTokens = this.expresionTokens.map(t => {
                return ['+', '-', 'x', '/'].includes(t) ? t : this.obtenerNumero(t)
            })
            const extra = this.valorActual ? ` ${this.obtenerNumero(this.valorActual)}` : ''
            this.valorPrevioTextElement.innerText = formattedTokens.join(' ') + extra
        } else if (this.operacion != null && this.valorPrevio !== '') {
            this.valorPrevioTextElement.innerText = `${this.obtenerNumero(this.valorPrevio)} ${this.operacion}`
        } else {
            this.valorPrevioTextElement.innerText = ''
        }
    }
}
// Selección de elementos (usar querySelector para uno solo, querySelectorAll para varios)
const valorPrevioTextElement = document.querySelector('[data-valor-previo]')
const valorActualTextElement = document.querySelector('[data-valor-actual]')
const numeroButtons = document.querySelectorAll('[data-numero]')
const operacionButtons = document.querySelectorAll('[data-operacion]')
const igualButton = document.querySelector('[data-igual]')
const porcentajeButton = document.querySelector('[data-porcentaje]')
const borrarButton = document.querySelector('[data-borrar]')
const borrarTodoButton = document.querySelector('[data-borrar-todo]')

const calculadora = new Calculadora(valorPrevioTextElement, valorActualTextElement)

// Eventos para números
numeroButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculadora.agregarnumero(button.innerText)
    })
})

// Eventos para operaciones
operacionButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculadora.RealizarOperacion(button.innerText)
    })
})

// Evento igual
igualButton.addEventListener('click', () => {
    calculadora.calcular()
})

// Evento porcentaje
porcentajeButton.addEventListener('click', () => {
    calculadora.porcentaje()
})

// Evento borrar último
borrarButton.addEventListener('click', () => {
    calculadora.borrar()
})

// Evento borrar todo
borrarTodoButton.addEventListener('click', () => {
    calculadora.borrarTodo()
})