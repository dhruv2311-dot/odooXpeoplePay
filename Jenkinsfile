pipeline {
  agent any

  options {
    timeout(time: 30, unit: 'MINUTES')
  }

  environment {
    DATABASE_URL = 'postgresql://ci:ci@127.0.0.1:5432/peoplepay_ci'
    JWT_SECRET = 'ci-only-secret-for-build-validation-not-production'
    NEXT_PUBLIC_DATA_MODE = 'mock'
    NEXT_PUBLIC_API_BASE_URL = '/api'
  }

  stages {
    stage('Verify Node.js') {
      steps {
        sh '''
          node --version
          npm --version
          node -e "if (Number(process.versions.node.split('.')[0]) < 22) { console.error('Node.js 22 or newer is required'); process.exit(1); }"
        '''
      }
    }

    stage('Install dependencies') {
      steps {
        sh 'npm ci'
      }
    }

    stage('Lint') {
      steps {
        sh 'npm run lint'
      }
    }

    stage('Type-check') {
      steps {
        sh 'npm run typecheck'
      }
    }

    stage('Test') {
      steps {
        sh 'npm test'
      }
    }

    stage('Build') {
      steps {
        sh 'npm run build'
      }
    }
  }
}