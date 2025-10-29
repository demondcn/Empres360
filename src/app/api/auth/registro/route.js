import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import db from '@/libs/db'

export async function POST(request) {
  try {
    const data = await request.json()

    // Validar que todos los campos requeridos estén presentes
    if (!data.name || !data.email || !data.password) {
      return NextResponse.json(
        { message: 'Todos los campos son obligatorios.' },
        { status: 400 }
      )
    }

    // Verificar si el usuario ya existe
    const existingUser = await db.User.findUnique({
      where: { email: data.email },
    })

    if (existingUser) {
      return NextResponse.json(
        { message: 'El correo ya está registrado.' },
        { status: 400 }
      )
    }

    // Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(data.password, 10)

    // Crear el nuevo usuario (👈 aquí el cambio importante)
    const newUser = await db.User.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
      },
    })

    // Excluir la contraseña de la respuesta
    const { password, ...user } = newUser

    return NextResponse.json(user)
  } catch (error) {
    console.error('❌ Error en registro:', error)
    return NextResponse.json(
      { message: 'Error interno del servidor.', error: error.message },
      { status: 500 }
    )
  }
}
