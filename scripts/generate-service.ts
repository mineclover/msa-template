#!/usr/bin/env ts-node

/**
 * 서비스 생성 CLI 도구
 *
 * 사용법:
 * pnpm generate-service --name=my-service --framework=react --port=8083
 *
 * 옵션:
 * --name: 서비스 이름 (kebab-case) [필수]
 * --framework: 프레임워크 (react|astro|vue|svelte) [기본값: react]
 * --port: 포트 번호 [기본값: 8083+]
 * --description: 서비스 설명
 */

import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

interface ServiceConfig {
  name: string
  namePascal: string
  nameCamel: string
  framework: 'react' | 'astro' | 'vue' | 'svelte'
  port: number
  description: string
}

class ServiceGenerator {
  private config: ServiceConfig
  private baseDir: string

  constructor(config: Partial<ServiceConfig> = {}) {
    // 설정 파싱
    const name = this.parseArgs().name || config.name || ''
    if (!name) {
      throw new Error('서비스 이름이 필수입니다. --name=<service-name>을 사용하세요.')
    }

    const framework = (this.parseArgs().framework || config.framework || 'react') as any
    const port = parseInt(this.parseArgs().port || String(config.port) || '8083', 10)
    const description = this.parseArgs().description || config.description || `${name} service`

    this.config = {
      name: this.kebabCase(name),
      namePascal: this.toPascalCase(name),
      nameCamel: this.toCamelCase(name),
      framework: this.validateFramework(framework),
      port,
      description,
    }

    this.baseDir = path.join(process.cwd(), 'packages')
  }

  /**
   * CLI 인자 파싱
   */
  private parseArgs(): Record<string, string> {
    const args: Record<string, string> = {}

    process.argv.slice(2).forEach((arg) => {
      const [key, value] = arg.replace(/^--/, '').split('=')
      if (key && value) {
        args[key] = value
      }
    })

    return args
  }

  /**
   * 문자열 변환 함수들
   */
  private kebabCase(str: string): string {
    return str
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[_\s]+/g, '-')
  }

  private toPascalCase(str: string): string {
    return str
      .split(/[-_\s]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('')
  }

  private toCamelCase(str: string): string {
    const pascal = this.toPascalCase(str)
    return pascal.charAt(0).toLowerCase() + pascal.slice(1)
  }

  /**
   * 프레임워크 검증
   */
  private validateFramework(framework: string): 'react' | 'astro' | 'vue' | 'svelte' {
    const valid = ['react', 'astro', 'vue', 'svelte']
    if (!valid.includes(framework)) {
      throw new Error(`지원하지 않는 프레임워크: ${framework}. (지원: ${valid.join(', ')})`)
    }
    return framework as 'react' | 'astro' | 'vue' | 'svelte'
  }

  /**
   * 템플릿 파일 로드 및 변수 치환
   */
  private processTemplate(templatePath: string, variables: Record<string, string>): string {
    let content = fs.readFileSync(templatePath, 'utf-8')

    // 변수 치환
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g')
      content = content.replace(regex, value)
    })

    return content
  }

  /**
   * 디렉토리 생성
   */
  private createDirectories(): void {
    const serviceDir = path.join(this.baseDir, `web-${this.config.name}`)

    const dirs = [
      serviceDir,
      path.join(serviceDir, 'src'),
      path.join(serviceDir, 'src', 'components'),
      path.join(serviceDir, 'src', 'services'),
      path.join(serviceDir, 'src', 'repositories'),
      path.join(serviceDir, 'src', 'utils'),
      path.join(serviceDir, 'src', 'types'),
      path.join(serviceDir, 'src', '__tests__'),
      path.join(serviceDir, 'src', '__tests__', 'unit'),
      path.join(serviceDir, 'src', '__tests__', 'integration'),
    ]

    dirs.forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
        console.log(`✓ 디렉토리 생성: ${path.relative(process.cwd(), dir)}`)
      }
    })
  }

  /**
   * 템플릿 파일 생성
   */
  private createFiles(): void {
    const serviceDir = path.join(this.baseDir, `web-${this.config.name}`)
    const templateDir = path.join(process.cwd(), 'templates', 'service-scaffold')

    const variables = {
      serviceNameKebab: this.config.name,
      ServiceName: this.config.namePascal,
      serviceName: this.config.nameCamel,
      port: this.config.port.toString(),
      framework: this.config.framework,
      jsxSetting: this.config.framework === 'react' ? 'react-jsx' : 'preserve',
      serviceDescription: this.config.description,
      devCommand: this.config.framework === 'astro' ? 'astro dev --port {{port}}' : 'vite --port {{port}}',
      buildCommand: this.config.framework === 'astro' ? 'astro build' : 'vite build',
      previewCommand:
        this.config.framework === 'astro' ? 'astro preview --port {{port}}' : 'vite preview --port {{port}}',
    }

    // package.json
    if (fs.existsSync(path.join(templateDir, 'package.json.template'))) {
      const content = this.processTemplate(path.join(templateDir, 'package.json.template'), variables)
      fs.writeFileSync(path.join(serviceDir, 'package.json'), content)
      console.log(`✓ 파일 생성: package.json`)
    }

    // tsconfig.json
    if (fs.existsSync(path.join(templateDir, 'tsconfig.json.template'))) {
      const content = this.processTemplate(path.join(templateDir, 'tsconfig.json.template'), variables)
      fs.writeFileSync(path.join(serviceDir, 'tsconfig.json'), content)
      console.log(`✓ 파일 생성: tsconfig.json`)
    }

    // vite.config.ts / astro.config.mjs
    if (this.config.framework !== 'astro' && fs.existsSync(path.join(templateDir, 'vite.config.ts.template'))) {
      const content = this.processTemplate(path.join(templateDir, 'vite.config.ts.template'), variables)
      fs.writeFileSync(path.join(serviceDir, 'vite.config.ts'), content)
      console.log(`✓ 파일 생성: vite.config.ts`)
    }

    // 서비스 클래스
    if (fs.existsSync(path.join(templateDir, 'src', 'services', 'example.service.ts.template'))) {
      const content = this.processTemplate(
        path.join(templateDir, 'src', 'services', 'example.service.ts.template'),
        variables,
      )
      fs.writeFileSync(path.join(serviceDir, 'src', 'services', `${this.config.name}.service.ts`), content)
      console.log(`✓ 파일 생성: src/services/${this.config.name}.service.ts`)
    }

    // 테스트 파일
    if (fs.existsSync(path.join(templateDir, 'src', '__tests__', 'unit', 'example.service.test.ts.template'))) {
      const content = this.processTemplate(
        path.join(templateDir, 'src', '__tests__', 'unit', 'example.service.test.ts.template'),
        variables,
      )
      fs.writeFileSync(
        path.join(serviceDir, 'src', '__tests__', 'unit', `${this.config.name}.service.test.ts`),
        content,
      )
      console.log(`✓ 파일 생성: src/__tests__/unit/${this.config.name}.service.test.ts`)
    }
  }

  /**
   * root package.json 업데이트
   */
  private updateRootPackageJson(): void {
    const rootPackageJsonPath = path.join(process.cwd(), 'package.json')
    const content = fs.readFileSync(rootPackageJsonPath, 'utf-8')
    const packageJson = JSON.parse(content)

    // dev script 업데이트
    if (!packageJson.scripts) {
      packageJson.scripts = {}
    }

    const serviceName = `web-${this.config.name}`
    const scriptName = `dev:${this.config.name}`
    const filterScript = `pnpm --filter ${serviceName} dev`

    if (!packageJson.scripts[scriptName]) {
      packageJson.scripts[scriptName] = filterScript
    }

    // dev:all script 업데이트
    if (packageJson.scripts.dev && !packageJson.scripts.dev.includes(filterScript)) {
      packageJson.scripts.dev += ` "${filterScript}"`
    }

    fs.writeFileSync(rootPackageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`)
    console.log(`✓ root package.json 업데이트됨`)
  }

  /**
   * tsconfig.json 업데이트
   */
  private updateRootTsconfig(): void {
    const rootTsconfigPath = path.join(process.cwd(), 'tsconfig.json')
    const content = fs.readFileSync(rootTsconfigPath, 'utf-8')
    const tsconfig = JSON.parse(content)

    const servicePath = `packages/web-${this.config.name}`
    const reference = { path: servicePath }

    if (!tsconfig.references) {
      tsconfig.references = []
    }

    const exists = tsconfig.references.some((ref: any) => ref.path === servicePath)
    if (!exists) {
      tsconfig.references.push(reference)
    }

    fs.writeFileSync(rootTsconfigPath, `${JSON.stringify(tsconfig, null, 2)}\n`)
    console.log(`✓ root tsconfig.json 업데이트됨`)
  }

  /**
   * 생성 실행
   */
  run(): void {
    console.log('\n🚀 서비스 생성 시작...\n')
    console.log(`📦 서비스 정보:`)
    console.log(`  - 이름: web-${this.config.name}`)
    console.log(`  - 프레임워크: ${this.config.framework}`)
    console.log(`  - 포트: ${this.config.port}`)
    console.log(`  - 설명: ${this.config.description}\n`)

    try {
      // 1. 디렉토리 생성
      console.log('📁 디렉토리 생성 중...')
      this.createDirectories()
      console.log('')

      // 2. 파일 생성
      console.log('📄 파일 생성 중...')
      this.createFiles()
      console.log('')

      // 3. root package.json 업데이트
      console.log('📝 root package.json 업데이트 중...')
      this.updateRootPackageJson()
      console.log('')

      // 4. root tsconfig.json 업데이트
      console.log('📝 root tsconfig.json 업데이트 중...')
      this.updateRootTsconfig()
      console.log('')

      // 5. 의존성 설치
      console.log('📦 의존성 설치 중...')
      const serviceDir = path.join(this.baseDir, `web-${this.config.name}`)
      execSync('pnpm install', { cwd: serviceDir, stdio: 'inherit' })
      console.log('')

      console.log('✅ 서비스 생성 완료!\n')
      console.log('🎯 다음 단계:')
      console.log(`  1. cd packages/web-${this.config.name}`)
      console.log(`  2. pnpm dev                          # 개발 서버 시작`)
      console.log(`  3. http://localhost:${this.config.port} 방문\n`)
    } catch (error) {
      console.error('❌ 오류 발생:', error instanceof Error ? error.message : error)
      process.exit(1)
    }
  }
}

// 실행
if (require.main === module) {
  new ServiceGenerator().run()
}

export default ServiceGenerator
