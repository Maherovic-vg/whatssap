import { NextResponse } from 'next/server';
import { prisma } from '@/helpers/db.js';
import bcrypt from 'bcrypt';

export async function POST(req) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, phoneNumber, country, city, password } = body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields: firstName, lastName, email, password' },
        { status: 400 }
      );
    }

    // Check if email is already taken
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email is already taken' },
        { status: 409 }
      );
    }

    // Find the 'tenant' role
    const tenantRole = await prisma.role.findUnique({
      where: { name: 'tenant' }
    });

    if (!tenantRole) {
      return NextResponse.json(
        { error: 'Tenant role is not defined in the system. Please run database seed.' },
        { status: 500 }
      );
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create the user
    const newUser = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phoneNumber,
        country,
        city,
        password: hashedPassword,
        roleId: tenantRole.id,
        // isActive and isVerified default to true via Prisma schema
      },
    });

    // Strip password from the response
    const { password: _, ...userWithoutPassword } = newUser;

    return NextResponse.json(
      { message: 'User registered successfully', user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during registration' },
      { status: 500 }
    );
  }
}
