pipeline {
    agent {
        label 'Uttarakhand-usp'
    }

    environment {
        AWS_ACCOUNT_ID     = credentials('ACCOUNT_ID')
        AWS_DEFAULT_REGION = 'ap-south-1'
        IMAGE_REPO_NAME    = 'inventory_frontend'
        IMAGE_TAG          = 'latest'
    }

    stages {

        stage('Login to AWS ECR') {
            steps {
                script {
                    sh """
                        aws ecr get-login-password --region ${AWS_DEFAULT_REGION} | \
                        docker login --username AWS --password-stdin \
                        ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_DEFAULT_REGION}.amazonaws.com
                    """
                }
            }
        }

        stage('Clone Git Repository') {
            steps {
                checkout([$class: 'GitSCM',
                    branches: [[name: '*/master']],
                    userRemoteConfigs: [[
                        credentialsId: 'd10ac3f1-efba-4a5e-84f7-4537979f9093',
                        url: 'https://kamalchouhanassrm@bitbucket.org/HostAssrm/usp_inventory_management_frontend.git'
                    ]]
                ])
            }
        }

        stage('Copy .env File') {
            steps {
                withCredentials([file(credentialsId: 'INVENTORY_FRONTEND_ENV', variable: 'SECRET_ENV_FILE')]) {
                    sh '''
                        cp $SECRET_ENV_FILE .env
                        echo ".env copied successfully"
                    '''
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    sh """
                        docker build -t ${IMAGE_REPO_NAME}:${IMAGE_TAG} .
                    """
                }
            }
        }

        stage('Push Image to ECR') {
            steps {
                script {
                    sh """
                        docker tag ${IMAGE_REPO_NAME}:${IMAGE_TAG} \
                        ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_DEFAULT_REGION}.amazonaws.com/${IMAGE_REPO_NAME}:${IMAGE_TAG}

                        docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_DEFAULT_REGION}.amazonaws.com/${IMAGE_REPO_NAME}:${IMAGE_TAG}
                    """
                }
            }
        }

        stage('Start Container using Docker Compose') {
            steps {
                script {
                    sh """
                        docker rm -f ${IMAGE_REPO_NAME} || true
                        docker-compose up -d ${IMAGE_REPO_NAME}
                    """
                }
            }
        }
    }

    post {
        failure {
            echo " Pipeline Failed!"
        }
        success {
            echo "Deployment Successful!"
        }
    }
}
