import { join } from 'node:path'
import { toLogicalID } from '@architect/utils'

// TODO issue: runtime version is wrong
// TODO issue: any error and it appears that the workflow does not exist; it does exist but syntax is bad. fun.
// TODO issue: need better whoami for architect in general...what fucking account am i in jfc

function getProps(o) {
  let name = Object.keys(o)[0]
  let timeout = o[name].timeout || 900
  let retains = o[name].retains || 14
  return { name, timeout, retains }
}

// add workflow lambda functions
export let set = {
  customLambdas({ arc, inventory }) {
    if (arc.workflows) {
      let l = []
      for (let r of arc.workflows) {
        let { name, timeout, retains } = getProps(r)
        let src = join('src', 'workflows', name)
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
        let { name, timeout, retains } = getProps(r)

        // get the custom function name
        let n = toLogicalID(name) + 'CustomLambda'

        // adds durable config 
        cloudformation.Resources[n].Properties.DurableConfig = {
          ExecutionTimeout: timeout,
          RetentionPeriodInDays: retains
        }

        // do the 'ol iam song and dance
        cloudformation.Resources[n].Properties.Policies = [{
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
