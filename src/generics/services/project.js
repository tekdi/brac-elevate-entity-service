const request = require('request')

/**
 * Tell project-service which entity belongs to a user, so it can keep it on the user's
 * userExtension document (coaches need it to submit projects/observations for participants).
 * Best effort: never throws and never blocks entity creation.
 * @function
 * @name linkEntityToUser
 * @param {Object} params
 * @param {String} params.userId - user-service user id (the entity's externalId)
 * @param {String} params.tenantId
 * @param {String} params.entityId - entity _id
 * @param {String} params.entityType - e.g. participant / linkageChampion
 * @param {Object} params.profile - whole user profile (becomes userExtension.metaInformation)
 * @param {Object} params.userInformation - { userId (actor), orgId, organizationCode }
 * @returns {Promise<Boolean>} true when project-service accepted the link
 */
const linkEntityToUser = function (userDetails) {
	return new Promise((resolve) => {
		try {
			const { userId, tenantId, entityId } = userDetails || {}
			if (!process.env.PROJECT_SERVICE_BASE_URL || !userId || !tenantId || !entityId) return resolve(false)
			const url = process.env.PROJECT_SERVICE_BASE_URL + CONSTANTS.endpoints.PROJECT_LINK_ENTITY
			const options = {
				headers: {
					'content-type': 'application/json',
					'internal-access-token': process.env.INTERNAL_ACCESS_TOKEN,
				},
				json: userDetails,
				timeout: 10000,
			}
			request.post(url, options, (err, res) => {
				if (err || !res || res.statusCode >= 400) {
					console.error('[linkEntityToUser] failed:', err ? err.message : res && res.statusCode)
					return resolve(false)
				}
				return resolve(true)
			})
		} catch (error) {
			console.error('[linkEntityToUser] error:', error.message)
			return resolve(false)
		}
	})
}

module.exports = { linkEntityToUser }
