import { join } from 'node:path'
import { toLogicalID } from '@architect/utils'

// TODO issue: runtime version is wrong
// TODO issue: any error and it appears that the workflow does not exist; it does exist but syntax is bad. fun.
// TODO issue: need better whoami for architect in general...what fucking account am i in jfc

// add workflow lambda functions
export let set = {
  customLambdas({ arc, inventory }) {
    if (arc.workflows) {
      let l = []
      for (let r of arc.workflows) {
        let name = r
        let src = join('src', 'workflows', r)
        l.push({name, src})
      }
      return l
    }
  }
}

// massage the custom lambdae with durable event config
export let deploy = {
  async start ({ arc, cloudformation }) {
    if (arc.workflows) {
      for (let r of arc.workflows) {

        // get the custom function name
        let n = toLogicalID(r) + 'CustomLambda'

        // adds durable config 
        cloudformation.Resources[n].DurableConfig = {
          ExecutionTimeout: 10,
          RetentionPeriodInDays: 1
        }

        // do the 'ol iam song and dance
        cloudformation.Resources[n].Policies = [{
          Version: '2012-10-17',
          Statement: {
            Effect: 'Allow',
            Action: [
              'lambda:CheckpointDurableExecutions',
              'lambda:GetDurableExecutionState'
            ],
            Resource: {
              'Fn::Sub': 'arn:aws:lambda:${AWS::Region}:${AWS::AccountId}:function:${'+ n +'}'
            }
          }
        }]
        // TODO add SSM params for disco here
        // !Ref DurableFunction.Alias

      }
    }
    return cloudformation
  }
}
