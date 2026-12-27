import { describe, expect, it, vi, afterEach } from 'vitest'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { VaultService } from '../src/main/vault'
import { askCloud, storeKey, hasKey } from '../src/main/cloud-agent'

const fake = vi.hoisted(() => ({ dir: '', response: 1 }))
vi.mock('electron', () => ({
  app: { getPath: () => fake.dir },
  safeStorage: { isEncryptionAvailable: () => true, encryptString: (s:string) => Buffer.from(s.split('').reverse().join('')), decryptString: (b:Buffer) => b.toString().split('').reverse().join('') },
  dialog: { showMessageBox: async () => ({response: fake.response}) }
}))
afterEach(() => { vi.unstubAllGlobals(); fake.response = 1 })
async function setup(mode: 'gemini' | 'hybrid') {
  fake.dir = await mkdtemp(join(tmpdir(), 'tv-cloud-'))
  const vault = new VaultService(join(fake.dir,'vault'))
  const paths = ['notes.txt','private.txt'].map(name => join(fake.dir,name))
  await writeFile(paths[0], 'Budget approved: 2400')
  await writeFile(paths[1], 'Unrelated secret')
  await vault.ingest(paths)
  const settings = await vault.getSettings()
  expect(settings.agentMode).toBe('local')
  await vault.saveSettings({...settings,agentMode:mode})
  await storeKey('sample-key-for-tests')
  expect((await readFile(join(fake.dir,'gemini.key'))).toString()).not.toContain('sample-key-for-tests')
  const send = vi.fn(async (_url:string,_opts:RequestInit) => Response.json({candidates:[{content:{parts:[{text:'2400'}]}}]}))
  vi.stubGlobal('fetch',send)
  return {vault,send,id:(await vault.snapshot()).items.find(f=>f.name==='notes.txt')!.id}
}
describe('Cloud file scope',()=>{
  it('requires selection and approval, and sends only the selected document',async()=>{
    const {vault,send,id}=await setup('gemini')
    await expect(askCloud(vault,'gemini','budget',[])).rejects.toThrow('Select')
    fake.response=0
    await expect(askCloud(vault,'gemini','budget',[id])).rejects.toThrow('Cancelled')
    expect(send).not.toHaveBeenCalled()
    fake.response=1
    await askCloud(vault,'gemini','budget',[id])
    const [url,opts]=send.mock.calls[0]
    expect(url).not.toContain('sample-key')
    expect(opts.body).toContain('2400')
    expect(opts.body).not.toContain('Unrelated')
    await storeKey(null)
    expect(hasKey()).toBe(false)
  })
  it('retrieves matching excerpts locally and avoids sending on no match',async()=>{
    const {vault,send}=await setup('hybrid')
    await expect(askCloud(vault,'hybrid','unknown',[])).rejects.toThrow('No matching')
    expect(send).not.toHaveBeenCalled()
    const answer=await askCloud(vault,'hybrid','budget',[])
    expect(answer.sources.map(f=>f.name)).toEqual(['notes.txt'])
    expect(send.mock.calls[0][1].body).not.toContain('Unrelated')
  })
})
