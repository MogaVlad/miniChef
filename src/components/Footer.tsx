import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

import logo from '../assets/logo.png'

export default function Footer() {
  return (
    <footer className='w-full bg-white'>
        <section className='px-4 sm:px-8 py-4'>
            <section className='flex flex-col sm:flex-row justify-between items-center gap-4'>
                <Link href='/' className='shrink-0 sm:-ml-2'><Image src={logo} alt='miniChef home' className='h-12 w-auto'></Image></Link>
                <section className='flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6'>
                    <div className='flex flex-wrap justify-center gap-4 sm:gap-6'>
                        <Link href='/about'  className='hover:text-main text-sm sm:text-base'>About Us</Link>
                        <Link href='/help'   className='hover:text-main text-sm sm:text-base'>Help & Support</Link>
                        <Link href='/terms'  className='hover:text-main text-sm sm:text-base'>Terms & Privacy</Link>
                        <a href='https://github.com/MogaVlad/miniChef' className='hover:text-main text-sm sm:text-base'>GitHub</a>
                    </div>
                </section>
            </section>
            <p className='text-center text-sm mt-4'> © 2023–2026 Moga Vlad-Mihai. Licensed under GPL-3.0</p>
        </section>
    </footer>
  )
}
